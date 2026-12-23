// Teclado 3D de la sección "Proceso".
// Cada paso del proceso es una tecla; ProcessScenes las "oprime" con el scroll.
// Todo es CSS: el volumen de cada tecla sale de capas apiladas en 3D que se
// van achicando hacia arriba (como una tecla de verdad: más ancha abajo).
// Como en un teclado real, cada tecla tiene su propio tamaño y su propia altura.

type Tone = "dark" | "light" | "glass";

type Key = {
  label: string;
  x: number; // posición en el teclado (px, antes de escalar)
  y: number;
  w: number; // ancho
  d: number; // fondo
  h: number; // altura
  tone: Tone;
  step?: number; // qué paso del proceso oprime esta tecla
  small?: string; // texto pequeño en la esquina
};

const K = 1.25; // escala general del teclado
const LAYERS = 14; // capas que forman los costados
const GLASS_LAYERS = 28; // el vidrio usa más capas, muy transparentes, para que se vea liso

const KEYS: Key[] = [
  // Fila de arriba
  { label: "idea", x: 0, y: 0, w: 150, d: 100, h: 40, tone: "light", step: 0, small: "01" },
  { label: "diseño", x: 160, y: 0, w: 110, d: 100, h: 54, tone: "dark", step: 1, small: "02" },
  { label: "code", x: 280, y: 0, w: 100, d: 100, h: 30, tone: "dark" },
  // Centro: el Enter de vidrio, más grande y más alto, con la S de neón adentro
  { label: "create", x: 0, y: 110, w: 110, d: 100, h: 34, tone: "light" },
  { label: "lanzar", x: 120, y: 110, w: 160, d: 210, h: 58, tone: "glass", step: 3 },
  { label: "código", x: 290, y: 110, w: 90, d: 100, h: 46, tone: "light", step: 2, small: "03" },
  { label: "play", x: 0, y: 220, w: 110, d: 100, h: 28, tone: "dark" },
  { label: "", x: 290, y: 220, w: 90, d: 100, h: 24, tone: "dark" },
];

const COLORS = {
  dark: { top: "#161817", rim: "#2a2d2b", side: "#0b0c0c", text: "rgba(255,255,255,0.5)", done: "#39FF88" },
  light: { top: "#dcdcd5", rim: "#f4f4ef", side: "#9c9c95", text: "rgba(11,11,12,0.55)", done: "#0D8C4D" },
};

// Cara de arriba: degradado radial = centro un poco hundido, como las teclas reales
const topFace = (c: { top: string; rim: string }) =>
  `radial-gradient(ellipse 75% 70% at 50% 46%, ${c.top} 55%, ${c.rim} 100%)`;

// La S de Sciox (la misma del logo)
const S_PATHS = [
  "M22 0H190L155 35H22C10 35 0 27 0 17.5C0 8 10 0 22 0Z",
  "M0 45H70L200 92V114H130L0 67V45Z",
  "M10 160L45 125H178C190 125 200 133 200 142.5C200 152 190 160 178 160H10Z",
];

export default function ProcessKeys() {
  return (
    <div className="pointer-events-none select-none [perspective:1100px]" aria-hidden="true">
      <div
        className="relative [transform-style:preserve-3d]"
        style={{ width: 380 * K, height: 320 * K, transform: "rotateX(54deg) rotateZ(-38deg)" }}
      >
        {/* Brillo verde en el escritorio, debajo del Enter de vidrio */}
        <div
          className="absolute rounded-full bg-sciox-green/20 blur-3xl"
          style={{ left: 90 * K, top: 100 * K, width: 220 * K, height: 240 * K }}
        />

        {KEYS.map((k, i) => {
          const glass = k.tone === "glass";
          const isStep = k.step !== undefined;
          const taper = Math.min(k.w, k.d) * K * 0.085; // la tecla se achica hacia arriba
          const radius = 16 * K;
          const c = glass ? null : COLORS[k.tone as "dark" | "light"];
          const layers = glass ? GLASS_LAYERS : LAYERS;

          return (
            <div
              key={i}
              className={`absolute [transform-style:preserve-3d] ${isStep ? `process-key process-key-${k.step}` : ""}`}
              data-h={k.h * K}
              data-top={c ? topFace(c) : undefined}
              data-done={c?.done}
              style={
                {
                  left: k.x * K,
                  top: k.y * K,
                  width: k.w * K,
                  height: k.d * K,
                  "--d": `${k.h * K}px`, // altura actual: ProcessScenes la baja al oprimir la tecla
                } as React.CSSProperties
              }
            >
              {/* Sombra en el escritorio */}
              {!glass && (
                <div
                  className="absolute -inset-1 translate-x-3 translate-y-3 bg-black/70 blur-lg"
                  style={{ borderRadius: radius + 4 }}
                />
              )}

              {/* Costados: cada capa un poco más pequeña que la de abajo */}
              {Array.from({ length: layers }, (_, l) => {
                const t = l / layers;
                return (
                  <div
                    key={l}
                    className="absolute"
                    style={{
                      inset: taper * t,
                      borderRadius: radius,
                      transform: `translateZ(calc(var(--d) * ${t}))`,
                      ...(glass
                        ? // Vidrio: capas casi invisibles; solo la base lleva un borde de luz
                          l === 0
                          ? { border: "1.5px solid rgba(255,255,255,0.35)", background: "rgba(57,255,136,0.05)" }
                          : l === Math.round(layers * 0.5)
                            ? { border: "1px solid rgba(255,255,255,0.12)", background: "rgba(225,255,238,0.018)" }
                            : { background: "rgba(225,255,238,0.018)" }
                        : { background: c!.side, filter: `brightness(${0.55 + 0.6 * t})` }),
                    }}
                  />
                );
              })}

              {/* Vidrio: la S de neón flota adentro, a media altura */}
              {glass && (
                <div
                  className="absolute inset-0 flex items-center justify-center"
                  style={{ transform: "translateZ(calc(var(--d) * 0.45))" }}
                >
                  <svg
                    viewBox="0 0 200 160"
                    className="neon-s opacity-60"
                    style={{
                      width: k.w * K * 0.5,
                      filter: "drop-shadow(0 0 6px #39FF88) drop-shadow(0 0 18px rgba(57,255,136,0.8))",
                    }}
                  >
                    {S_PATHS.map((d) => (
                      <path key={d} d={d} fill="#39FF88" />
                    ))}
                  </svg>
                </div>
              )}

              {/* Cara de arriba */}
              <div
                className="key-top absolute flex flex-col justify-between p-4 font-mono"
                style={{
                  inset: taper,
                  borderRadius: radius - 2,
                  transform: "translateZ(var(--d))",
                  ...(glass
                    ? {
                        background:
                          "linear-gradient(140deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.04) 40%, rgba(57,255,136,0.08) 100%)",
                        border: "1.5px solid rgba(255,255,255,0.45)",
                        color: "rgba(255,255,255,0.9)",
                        boxShadow: "inset 0 0 22px rgba(255,255,255,0.12)",
                      }
                    : {
                        background: topFace(c!),
                        color: c!.text,
                        boxShadow:
                          "inset 0 2px 1px rgba(255,255,255,0.25), inset 0 -3px 6px rgba(0,0,0,0.18)",
                      }),
                }}
              >
                {glass && (
                  <>
                    {/* Reflejos del vidrio: franjas de luz en diagonal y un brillo en la esquina */}
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{
                        borderRadius: radius - 2,
                        background:
                          "linear-gradient(115deg, transparent 22%, rgba(255,255,255,0.38) 30%, rgba(255,255,255,0.08) 36%, transparent 40%, transparent 58%, rgba(255,255,255,0.18) 62%, transparent 66%)",
                      }}
                    />
                    <div className="pointer-events-none absolute top-2 left-2 h-6 w-6 rounded-full bg-white/70 blur-md" />
                  </>
                )}
                {/* Borde de luz verde: ProcessScenes lo enciende al oprimir la tecla, como las tarjetas del blog */}
                {isStep && (
                  <div
                    className="key-ring pointer-events-none absolute -inset-[2px] border-2 border-sciox-green opacity-0 shadow-[0_0_30px_4px_rgba(57,255,136,0.55)]"
                    style={{ borderRadius: radius }}
                  />
                )}
                <span className="relative self-end text-[10px] opacity-60">{k.small ?? ""}</span>
                <span className={glass ? "relative text-lg font-semibold" : "key-label relative text-base"}>
                  {glass ? `⏎ ${k.label}` : k.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
