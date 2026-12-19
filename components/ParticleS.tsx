"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { preloaderBus } from "@/components/preloaderBus";

// La imagen del vidrio mide 900 × 738
const W = 900;
const H = 738;
const LANDING_MS = 900; // lo que dura el viaje de la pantalla de carga a la portada
const AUTO_FILL_MS = 1500; // si ya vio el preloader: lo que tardan en llenar la S
const FREE_RATIO = 0.12; // 12% de partículas se quedan flotando por fuera

// ── Shaders: el "dibujo" de cada partícula, corre en la GPU ──
const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  attribute float aPhase;
  uniform float uDpr;
  uniform float uTime;
  uniform float uScale;
  varying float vAlpha;
  void main() {
    // "Respira": el tamaño y el brillo suben y bajan, cada partícula a su ritmo
    float breathe = 0.8 + 0.2 * sin(uTime * 1.6 + aPhase);
    vAlpha = aAlpha * breathe;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uScale * uDpr * breathe;
  }
`;

const fragmentShader = /* glsl */ `
  varying float vAlpha;
  void main() {
    // Un punto redondo y suave: centro blanco verdoso, borde verde de la marca
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float glow = smoothstep(0.5, 0.0, d);
    vec3 green = vec3(0.224, 1.0, 0.533); // #39FF88
    vec3 color = mix(green, vec3(0.9, 1.0, 0.94), glow * glow * 0.5);
    gl_FragColor = vec4(color, vAlpha * glow);
  }
`;

type Box = { x: number; y: number; w: number; h: number };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

// Lee los píxeles VERDES de la S llena de gel: esas son las posiciones del interior del vidrio
async function sampleInterior(): Promise<Float32Array> {
  const img = new Image();
  img.src = "/s-llena.webp";
  await img.decode();
  const sw = 300;
  const sh = Math.round((sw * H) / W);
  const canvas = document.createElement("canvas"); // canvas oculto: nunca se agrega a la página
  canvas.width = sw;
  canvas.height = sh;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, sw, sh);
  const data = ctx.getImageData(0, 0, sw, sh).data;

  const points: number[] = [];
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      const i = (y * sw + x) * 4;
      const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
      // Es gel si es bastante opaco y claramente verde (el vidrio es blanco/gris, no cuenta)
      if (a > 150 && g > 110 && g > r * 1.35 && g > b * 1.1) points.push(x / sw, y / sh);
    }
  }
  return new Float32Array(points);
}

// ── Los "pintores": solo DIBUJAN las partículas. La física es la misma para los dos ──
type Painter = {
  kind: "WebGL" | "Canvas 2D";
  render: (t: number, scale: number) => void;
  resize: (w: number, h: number) => void;
  dispose: () => void;
};
type Particles = { pos: Float32Array; size: Float32Array; alpha: Float32Array; phase: Float32Array };

// Pintor 1 (el principal): Three.js / WebGL, dibuja miles de puntos en la tarjeta gráfica.
// Devuelve null si el navegador no deja crear WebGL (pasa en algunas apps y iPads).
function webglPainter(
  host: HTMLElement,
  p: Particles,
  w: number,
  h: number,
  dpr: number,
  onLost: () => void,
): Painter | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
  } catch {
    return null;
  }
  renderer.setPixelRatio(dpr);
  renderer.setSize(w, h);
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  // Cámara ortográfica de 0 a w y de 0 a h: 1 unidad = 1 píxel, el (0,0) arriba a la izquierda
  const camera = new THREE.OrthographicCamera(0, w, 0, h, -10, 10);

  const geometry = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(p.pos, 3);
  posAttr.setUsage(THREE.DynamicDrawUsage); // le avisa a la GPU que cambia en cada frame
  geometry.setAttribute("position", posAttr);
  geometry.setAttribute("aSize", new THREE.BufferAttribute(p.size, 1));
  geometry.setAttribute("aAlpha", new THREE.BufferAttribute(p.alpha, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(p.phase, 1));

  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: { uDpr: { value: dpr }, uTime: { value: 0 }, uScale: { value: 1 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending, // los puntos que se cruzan suman luz, como neón
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);

  // Safari puede "perder" WebGL (por ejemplo, al suspender la pestaña): avisamos para cambiar de pintor
  const canvas = renderer.domElement;
  const handleLost = (e: Event) => {
    e.preventDefault();
    onLost();
  };
  canvas.addEventListener("webglcontextlost", handleLost);

  return {
    kind: "WebGL",
    render(t, scale) {
      posAttr.needsUpdate = true;
      material.uniforms.uTime.value = t;
      material.uniforms.uScale.value = scale;
      renderer.render(scene, camera);
    },
    resize(nw, nh) {
      renderer.setSize(nw, nh);
      camera.right = nw;
      camera.bottom = nh;
      camera.updateProjectionMatrix();
    },
    dispose() {
      canvas.removeEventListener("webglcontextlost", handleLost);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}

// Pintor 2 (plan B): Canvas 2D. Funciona en TODOS los navegadores.
// Dibuja un "punto de luz" una sola vez y lo estampa en cada partícula.
function canvas2dPainter(host: HTMLElement, p: Particles, w: number, h: number, dpr: number): Painter {
  const canvas = document.createElement("canvas");
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  host.appendChild(canvas);
  const ctx = canvas.getContext("2d")!;

  // El "sello": un punto con centro blanco verdoso y borde verde que se desvanece
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 32;
  const s = sprite.getContext("2d")!;
  const g = s.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, "rgba(230, 255, 240, 1)");
  g.addColorStop(0.35, "rgba(57, 255, 136, 0.9)");
  g.addColorStop(1, "rgba(57, 255, 136, 0)");
  s.fillStyle = g;
  s.fillRect(0, 0, 32, 32);

  let cw = w;
  let ch = h;
  const resize = (nw: number, nh: number) => {
    cw = nw;
    ch = nh;
    canvas.width = Math.round(nw * dpr);
    canvas.height = Math.round(nh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize(w, h);

  return {
    kind: "Canvas 2D",
    render(t, scale) {
      ctx.clearRect(0, 0, cw, ch);
      ctx.globalCompositeOperation = "lighter"; // igual que en WebGL: los puntos suman luz
      for (let i = 0; i < p.size.length; i++) {
        const breathe = 0.8 + 0.2 * Math.sin(t * 1.6 + p.phase[i]);
        const d = p.size[i] * scale * breathe * 1.3;
        ctx.globalAlpha = p.alpha[i] * breathe;
        ctx.drawImage(sprite, p.pos[i * 3] - d / 2, p.pos[i * 3 + 1] - d / 2, d, d);
      }
      ctx.globalAlpha = 1;
    },
    resize,
    dispose() {
      canvas.remove();
    },
  };
}

export default function ParticleS() {
  const wrap = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const boxEl = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false); // si algo falla: se muestra el vidrio solo
  const [debugText, setDebugText] = useState<string | null>(null); // ?debug → info en pantalla

  useEffect(() => {
    // ── Modo diagnóstico: abre la página con ?debug y verás qué pasa, escrito en pantalla ──
    const debug = new URLSearchParams(window.location.search).has("debug");
    const log = (msg: string) => {
      if (debug) window.setTimeout(() => setDebugText((prev) => (prev ? `${prev}\n` : "") + msg), 0);
    };
    // Si algo falla, no dejamos la portada vacía: mostramos el vidrio solo
    const report = (err: unknown) => {
      log(`❌ ${err instanceof Error ? `${err.name}: ${err.message}` : String(err)}`);
      window.setTimeout(() => setFailed(true), 0);
    };

    try {
      const wrapEl = wrap.current!;
      const slotEl = slot.current!;
      const glassBox = boxEl.current!;
      const hostEl = host.current!;

      const isMobile = window.matchMedia("(max-width: 767px)").matches; // celular
      const isTouch = window.matchMedia("(pointer: coarse)").matches; // celular o tablet (se usa con el dedo)
      // Vertical (más alta que ancha): la S va tenue detrás del texto, como en celular. Se recalcula al girar
      let dimmed = isMobile || window.innerHeight > window.innerWidth;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const skipped = document.documentElement.hasAttribute("data-sciox-loaded");

      // Menos partículas en pantallas táctiles = más fluido en celular y tablet
      const N = isMobile ? 1800 : isTouch ? 2600 : 4500;
      const NFREE = Math.round(N * FREE_RATIO);
      const REPEL_R = isMobile ? 60 : isTouch ? 80 : 90; // radio en px donde el mouse/dedo las empuja
      const REPEL_R2 = REPEL_R * REPEL_R;

      let vw = wrapEl.clientWidth;
      let vh = wrapEl.clientHeight;

      const dpr = Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2);

      // ── Datos de cada partícula ──
      const pos = new Float32Array(N * 3); // posición x, y, z (lo que dibuja Three.js)
      const vel = new Float32Array(N * 2); // velocidad x, y
      const home = new Float32Array(N * 2); // su lugar dentro de la S (0–1, relativo a la imagen)
      const delay = new Float32Array(N); // en qué % del progreso arranca a volar (las de abajo primero)
      const phase = new Float32Array(N);
      const size = new Float32Array(N);
      const alpha = new Float32Array(N);

      for (let i = 0; i < N; i++) {
        const free = i < NFREE;
        // Al cargar: regadas por toda la pantalla
        pos[i * 3] = Math.random() * vw;
        pos[i * 3 + 1] = Math.random() * vh;
        delay[i] = Math.random() * 0.6;
        phase[i] = Math.random() * Math.PI * 2;
        size[i] = free ? 1.5 + Math.random() * 2 : 2.2 + Math.random() * 2.8;
        alpha[i] = free ? 0.4 + Math.random() * 0.4 : 0.7 + Math.random() * 0.3;
        // Las libres flotan alrededor de la S; las demás esperan su lugar adentro
        home[i * 2] = free ? -0.25 + Math.random() * 1.5 : 0.5;
        home[i * 2 + 1] = free ? -0.3 + Math.random() * 1.6 : 0.5;
      }

      // ── El pintor: WebGL si el navegador lo permite; si no (o si se pierde), Canvas 2D ──
      // (Para probar el plan B a propósito: abre la página con ?2d al final de la URL)
      const particles = { pos, size, alpha, phase };
      const force2d = new URLSearchParams(window.location.search).has("2d");
      const use2d = () => {
        log("⚠️ se perdió WebGL → cambio a Canvas 2D");
        painter.dispose();
        painter = canvas2dPainter(hostEl, particles, vw, vh, dpr);
      };
      let painter: Painter =
        (!force2d && webglPainter(hostEl, particles, vw, vh, dpr, use2d)) ||
        canvas2dPainter(hostEl, particles, vw, vh, dpr);
      log(`pantalla ${vw}×${vh} · dpr ${dpr} · táctil ${isTouch} · ${N} partículas`);
      log(`pintor: ${painter.kind}`);

      // Cuando la imagen del gel carga, cada partícula interior recibe su lugar
      let ready = false;
      sampleInterior()
        .then((inside) => {
          const count = inside.length / 2;
          if (!count) return;
          for (let i = NFREE; i < N; i++) {
            const k = Math.floor(Math.random() * count) * 2;
            home[i * 2] = inside[k] + (Math.random() - 0.5) / 300; // + un poquito de ruido
            home[i * 2 + 1] = inside[k + 1] + (Math.random() - 0.5) / 300;
            // Se llena como un vaso: mientras más abajo está su lugar (v cerca de 1), antes arranca.
            // v = 1 (abajo) → delay ≈ 0   ·   v = 0 (arriba) → delay ≈ 0.5
            delay[i] = (1 - home[i * 2 + 1]) * 0.5 + Math.random() * 0.06;
          }
          ready = true;
          log(`interior de la S: ${count} píxeles`);
        })
        .catch((err) => log(`❌ no pude leer s-llena.webp: ${String(err)}`));

      // ── Dónde está la S ──
      const centerBox = (): Box => {
        const w = isMobile ? 260 : 340;
        const h = (w * H) / W;
        return { x: vw / 2 - w / 2, y: vh / 2 - h / 2 - 30, w, h };
      };
      let heroBox: Box = { x: 0, y: 0, w: 1, h: 1 };
      const measureHero = () => {
        const r = slotEl.getBoundingClientRect();
        const o = wrapEl.getBoundingClientRect();
        heroBox = { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height };
      };
      measureHero();

      // ── Mouse / dedo ──
      const pointer = { x: -9999, y: -9999 };
      const onMove = (e: PointerEvent) => {
        const o = wrapEl.getBoundingClientRect();
        pointer.x = e.clientX - o.left;
        pointer.y = e.clientY - o.top;
      };
      const onLeave = () => {
        pointer.x = pointer.y = -9999;
      };

      const onResize = () => {
        vw = wrapEl.clientWidth;
        vh = wrapEl.clientHeight;
        painter.resize(vw, vh);
        dimmed = isMobile || vh > vw;
        measureHero();
      };

      // ── El loop: física + dibujo, 60 veces por segundo ──
      const start = performance.now();
      let landStart = 0;
      let raf = 0;
      let visible = true;

      const loop = (now: number) => {
        raf = 0;
        if (!visible) return;
        try {
          step(now);
        } catch (err) {
          report(err); // se detiene y muestra el error (no repite el error 60 veces por segundo)
          return;
        }
        raf = requestAnimationFrame(loop);
      };

      let lastLog = -1; // diagnóstico: último 25% reportado
      const step = (now: number) => {
        const t = (now - start) / 1000;
        const bus = preloaderBus.get();
        if (debug) {
          // Cada 25% de la carga: en qué fase va, cuánto lleva y cómo está la capa
          const mark = Math.floor((bus.p ?? 0) * 4);
          if (mark !== lastLog) {
            lastLog = mark;
            const cs = getComputedStyle(wrapEl);
            log(`${bus.phase} ${Math.round((bus.p ?? 0) * 100)}% · capa z=${cs.zIndex} · vidrio ${glassBox.style.opacity || "0"} · listo ${ready}`);
          }
        }

        // 1. ¿Cuánto se ha llenado? (0 = nada, 1 = llena)
        let fill: number;
        if (reduce) fill = 1;
        else if (skipped || bus.phase === "skipped") fill = clamp01((now - start) / AUTO_FILL_MS);
        else if (bus.phase === "idle" || bus.phase === "loading") fill = bus.p;
        else fill = 1;

        // 2. ¿Dónde está la S? En el centro mientras carga; viajando; o en la portada
        let travel: number; // 0 = centro, 1 = portada
        if (skipped || reduce || bus.phase === "skipped" || bus.phase === "done") travel = 1;
        else if (bus.phase === "landing") {
          if (!landStart) {
            landStart = now;
            measureHero();
          }
          travel = easeInOut(clamp01((now - landStart) / LANDING_MS));
        } else travel = 0;

        const c = centerBox();
        const float = Math.sin(t * 1.1) * 8 * travel; // en la portada flota arriba y abajo
        const box: Box = {
          x: lerp(c.x, heroBox.x, travel),
          y: lerp(c.y, heroBox.y, travel) + float,
          w: lerp(c.w, heroBox.w, travel),
          h: lerp(c.h, heroBox.h, travel),
        };

        // Mientras carga, la capa va ENCIMA de la pantalla negra; después, detrás del texto
        const onTop = travel < 1 && !skipped;
        wrapEl.style.zIndex = onTop ? "110" : "5";
        wrapEl.style.opacity = String(dimmed ? lerp(1, 0.6, travel) : 1);

        // El vidrio sigue a la caja
        glassBox.style.transform = `translate(${box.x}px, ${box.y}px) scale(${box.w / W})`;
        glassBox.style.opacity = String(clamp01(fill * 3)); // aparece al empezar a llenarse

        // 3. Física de cada partícula
        const scale = Math.pow(box.w / c.w, 0.45); // más grandes cuando la S crece
        for (let i = 0; i < N; i++) {
          const i2 = i * 2;
          const i3 = i * 3;
          const free = i < NFREE;
          const ph = phase[i];
          let x = pos[i3];
          let y = pos[i3 + 1];

          // ¿Ya le tocó volar? Cada una arranca en un momento distinto del progreso
          // Rampa corta (0.25): la "línea de llenado" sube bien marcada, de abajo hacia arriba
          const s = ready || free ? clamp01((fill - delay[i]) / 0.25) : 0;

          // Su lugar en la pantalla, con una ola suave adentro ("respira")
          let hx = box.x + home[i2] * box.w;
          let hy = box.y + home[i2 + 1] * box.h + Math.sin(home[i2] * 12 + t * 1.4) * 1.5 * scale;
          if (free) {
            hx += Math.sin(t * 0.3 + ph) * 14;
            hy += Math.cos(t * 0.25 + ph * 1.3) * 14;
          }

          // Resorte: la jala hacia su lugar (más fuerte a medida que le toca)
          let ax = (hx - x) * 0.022 * s; // 0.022: llegan más rápido a su lugar (antes 0.016)
          let ay = (hy - y) * 0.022 * s;

          // Mientras no le toca, deambula despacio
          ax += Math.sin(t * 0.6 + ph * 3) * 0.03 * (1 - s);
          ay += Math.cos(t * 0.5 + ph * 2) * 0.03 * (1 - s);

          // Repulsión: si el mouse/dedo está cerca, la empuja hacia afuera
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < REPEL_R2) {
            const d = Math.sqrt(d2) + 0.001;
            const f = (1 - d2 / REPEL_R2) * 2.2;
            ax += (dx / d) * f;
            ay += (dy / d) * f;
          }

          // Velocidad con freno (0.86): llega suave y sin rebotar demasiado
          vel[i2] = (vel[i2] + ax) * 0.86;
          vel[i2 + 1] = (vel[i2 + 1] + ay) * 0.86;
          x += vel[i2];
          y += vel[i2 + 1];

          if (reduce && ready) {
            x = hx;
            y = hy;
          }
          pos[i3] = x;
          pos[i3 + 1] = y;
        }

        painter.render(t, scale);
      };

      // Solo anima cuando la portada está en pantalla (ahorra batería)
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(loop);
      });
      observer.observe(wrapEl);

      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onMove, { passive: true });
      window.addEventListener("pointerup", onLeave);
      document.addEventListener("pointerleave", onLeave);
      window.addEventListener("resize", onResize);
      raf = requestAnimationFrame(loop);

      return () => {
        cancelAnimationFrame(raf);
        observer.disconnect();
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerdown", onMove);
        window.removeEventListener("pointerup", onLeave);
        document.removeEventListener("pointerleave", onLeave);
        window.removeEventListener("resize", onResize);
        painter.dispose();
      };
    } catch (err) {
      report(err);
    }
  }, []);

  return (
    // Vive pegada arriba del documento (no dentro de <main>) para poder ponerse
    // ENCIMA de la pantalla de carga mientras carga, y DETRÁS del texto después.
    // transform-gpu (translateZ(0)) le da su propia capa de GPU: sin eso, Safari en iPad
    // a veces pinta la pantalla de carga (fixed) encima de las partículas aunque tengan más z-index.
    <>
      <div
        ref={wrap}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-110 h-svh transform-gpu overflow-hidden md:h-screen"
        style={failed ? { zIndex: 5 } : undefined}
      >
        {/* Lugar invisible: marca dónde vive la S en la portada. portrait: = tablet vertical */}
        <div
          ref={slot}
          className="absolute top-[38%] left-[119%] aspect-900/738 h-[71svh] -translate-x-1/2 -translate-y-1/2 md:top-[57%] md:left-[88%] md:h-[92vh] md:portrait:top-[30%] md:portrait:left-[92%] md:portrait:h-[52svh]"
        >
          {/* Respaldo: si las partículas fallan, al menos el vidrio queda en su lugar */}
          {failed && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src="/s-vacia.webp" alt="" width={W} height={H} className="h-full w-full" />
          )}
        </div>

        {/* El vidrio vacío: el contenedor. El JS lo mueve y escala */}
        <div ref={boxEl} className="absolute top-0 left-0 origin-top-left opacity-0" style={{ width: W, height: H }}>
          <div className="absolute inset-[8%] rounded-full blur-3xl [background:radial-gradient(closest-side,rgba(57,255,136,0.18),transparent)]" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/s-vacia.webp" alt="" width={W} height={H} className="relative h-full w-full" />
        </div>

        {/* Aquí Three.js pone su canvas con las partículas */}
        <div ref={host} className="absolute inset-0" />
      </div>

      {/* Panel de diagnóstico (solo con ?debug en la URL) */}
      {debugText && (
        <pre className="fixed bottom-4 left-4 z-200 max-w-[90vw] rounded-lg border border-sciox-green/40 bg-black/90 p-3 font-mono text-[11px] whitespace-pre-wrap text-sciox-green">
          {debugText}
        </pre>
      )}
    </>
  );
}
