"use client";

import { useRef, useState } from "react";
import { preload } from "react-dom";
import { useLocale } from "next-intl";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

// Las 2 imágenes miden 900 × 738 y encajan exactamente una sobre la otra
const W = 900;
const H = 738;
const S_FRACTION = 0.89; // la S ocupa el 89% del alto de la imagen (el resto es margen negro)

// Ola que se repite cada 450 px (por eso al moverla -450 no se nota el salto)
const WAVE =
  "M0 20 Q112.5 -8 225 20 T450 20 T675 20 T900 20 T1125 20 T1350 20 V1000 H0 Z";
const LEVEL_EMPTY = H; // la ola abajo del todo (no se ve nada de la llena)
const LEVEL_FULL = -50; // la ola arriba del todo (se ve toda la llena)

const KEY = "sciox-loaded"; // marca en sessionStorage: "ya vio el preloader"
const DURATION = 2.2; // segundos de carga

// ¿Dónde queda la S de la portada en la pantalla?
function heroSTarget(el: HTMLElement) {
  const rect = el.getBoundingClientRect();

  // Si en la portada está la S de imagen (HeroS), aterriza exactamente encima de ella
  const hero = document.querySelector("[data-hero-s]");
  if (hero) {
    const r = hero.getBoundingClientRect();
    return {
      x: r.left + r.width / 2 - (rect.left + rect.width / 2),
      y: r.top + r.height / 2 - (rect.top + rect.height / 2),
      scale: r.height / rect.height,
    };
  }

  // Si no, calcula dónde queda la S 3D (GlassS)
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const halfH = 8 * Math.tan(((35 / 2) * Math.PI) / 180);
  const halfW = halfH * (vw / vh);
  const mobile = vw / vh < 1;
  const [wx, wy] = mobile ? [1.6, 0.6] : [3.4, -0.35];
  const sHeight = 160 * (mobile ? 0.02 : 0.026);

  const cx = vw / 2 + (wx / halfW) * (vw / 2);
  const cy = vh / 2 - (wy / halfH) * (vh / 2);
  const h = (sHeight / (2 * halfH)) * vh;

  return {
    x: cx - (rect.left + rect.width / 2),
    y: cy - (rect.top + rect.height / 2),
    scale: h / (rect.height * S_FRACTION),
  };
}

export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);
  const label = useLocale() === "en" ? "compiling" : "compilando";

  // Le dice al navegador que descargue las imágenes lo antes posible
  preload("/s-vacia.webp", { as: "image" });
  preload("/s-llena.webp", { as: "image" });

  useGSAP(
    () => {
      const html = document.documentElement;
      let seen = false;
      try {
        seen = sessionStorage.getItem(KEY) === "1";
      } catch {}

      // Ya lo vio en esta visita → se esconde al instante
      if (seen) {
        html.setAttribute("data-sciox-loaded", "");
        return;
      }

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const pct = root.current!.querySelector(".pct")!;
      const sBox = root.current!.querySelector<HTMLElement>(".loader-s")!;

      // Mientras carga no se puede hacer scroll
      const block = (e: Event) => e.preventDefault();
      window.addEventListener("wheel", block, { passive: false });
      window.addEventListener("touchmove", block, { passive: false });
      const release = () => {
        window.removeEventListener("wheel", block);
        window.removeEventListener("touchmove", block);
      };

      // ── Lo que se mueve SIEMPRE mientras carga ──
      // Las piezas de la ola (dentro de la máscara SVG)
      const liquid = root.current!.querySelector(".liquid")!;
      const bobEl = root.current!.querySelector(".bob")!;
      // El gel sube y baja un poquito, como si se moviera dentro del vaso
      const bob = gsap.to(bobEl, { attr: { transform: "translate(0 6)" }, duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: -1 });
      const waveX = { x: 0 };
      const loops = [
        bob,
        // La ola corre de lado sin parar
        gsap.to(waveX, {
          x: -450,
          duration: 1.8,
          ease: "none",
          repeat: -1,
          onUpdate: () => root.current?.querySelector(".wave")?.setAttribute("transform", `translate(${waveX.x} 0)`),
        }),
      ];

      const counter = { v: 0 };
      let target = { x: 0, y: 0, scale: 1 };

      const tl = gsap.timeline({
        paused: true,
        onComplete: () => {
          release();
          loops.forEach((l) => l.kill());
          try {
            sessionStorage.setItem(KEY, "1");
          } catch {}
          html.setAttribute("data-sciox-loaded", "");
          setDone(true);
        },
      });

      // 1. El gel sube y el contador va de 0% a 100%; la S se va iluminando
      tl.to(counter, {
        v: 100,
        duration: reduce ? 0.4 : DURATION,
        ease: "power1.inOut",
        onUpdate: () => {
          const p = counter.v / 100;
          pct.textContent = `${Math.round(counter.v)}%`;
          liquid.setAttribute("transform", `translate(0 ${LEVEL_EMPTY + (LEVEL_FULL - LEVEL_EMPTY) * p})`);
          gsap.set(".glow", { opacity: 0.45 * p }); // el resplandor crece con el gel
        },
      });

      // Si la página todavía no terminó de cargar, espera en 100%
      tl.add(() => {
        if (document.readyState !== "complete") {
          tl.pause();
          window.addEventListener("load", () => tl.resume(), { once: true });
        }
      });

      // 2. ¡Chapoteo! El gel salta, la S late y se va el texto
      tl.add(() => bob.kill());
      tl.to(bobEl, { attr: { transform: "translate(0 -10)" }, duration: 0.15, ease: "power2.out" });
      tl.to(bobEl, { attr: { transform: "translate(0 0)" }, duration: 0.7, ease: "elastic.out(1, 0.3)" });
      tl.to(".loader-s", { scale: 1.04, duration: 0.15, yoyo: true, repeat: 1 }, "<-0.15");
      tl.to(".loader-text", { opacity: 0, y: 10, duration: 0.3 }, "<");

      // 3. La S vuela hasta donde está la S de vidrio y crece a su tamaño
      tl.add(() => {
        target = heroSTarget(sBox);
      });
      tl.to(".loader-s", {
        x: () => target.x,
        y: () => target.y,
        scale: () => target.scale,
        duration: reduce ? 0.01 : 1,
        ease: "power3.inOut",
      });

      // 4. El fondo negro se desvanece y la S se funde con la de vidrio
      tl.to(root.current, { backgroundColor: "rgba(8, 8, 8, 0)", duration: 0.7 }, "<0.3");
      tl.to(".loader-s", { opacity: 0, duration: 0.4 }, "-=0.35");

      // Arranca cuando las 2 imágenes están listas (o a los 1.5 s, lo que pase primero)
      // "alive" evita darle play a una animación que React ya canceló
      let alive = true;
      const imgs = Array.from(root.current!.querySelectorAll("img"));
      Promise.race([
        Promise.all(imgs.map((img) => img.decode().catch(() => {}))),
        new Promise((r) => setTimeout(r, 1500)),
      ]).then(() => {
        if (alive) tl.play();
      });

      return () => {
        alive = false;
        release();
      };
    },
    { scope: root }
  );

  if (done) return null;

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="fixed inset-0 z-100 flex flex-col items-center justify-center bg-sciox-black [html[data-sciox-loaded]_&]:hidden"
    >
      {/* Las fotos tienen fondo transparente: funcionan sobre cualquier fondo */}
      <div className="loader-s relative w-64 md:w-80">
        {/* Resplandor verde redondo detrás de la S (empieza apagado) */}
        <div className="glow absolute inset-[-15%] rounded-full opacity-0 blur-3xl [background:radial-gradient(closest-side,#39FF88,transparent)]" />

        {/* Capa 1: la S de vidrio VACÍA */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/s-vacia.webp" alt="" width={W} height={H} className="relative block w-full" />

        {/* Capa 2: la S LLENA, que solo se ve debajo de la ola (máscara SVG) */}
        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full">
          <defs>
            <mask id="gel-mask" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
              <g className="liquid" transform={`translate(0 ${LEVEL_EMPTY})`}>
                <g className="bob" transform="translate(0 0)">
                  <path className="wave" d={WAVE} fill="white" />
                </g>
              </g>
            </mask>
          </defs>
          <image href="/s-llena.webp" width={W} height={H} mask="url(#gel-mask)" />
        </svg>
      </div>

      <p className="loader-text mt-8 font-mono text-xs tracking-[0.3em] text-white/60 md:text-sm">
        {label}… <span className="pct text-sciox-green">0%</span>
      </p>
    </div>
  );
}
