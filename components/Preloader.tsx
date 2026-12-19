"use client";

import { useRef, useState } from "react";
import { useLocale } from "next-intl";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { preloaderBus } from "@/components/preloaderBus";

gsap.registerPlugin(useGSAP);

const KEY = "sciox-loaded"; // marca en sessionStorage: "ya vio el preloader"
const DURATION = 3.8; // segundos de carga (más pausado para que se vea el llenado)

// El Preloader ahora solo pone el fondo negro y el "compilando… %".
// Las partículas y el vidrio los dibuja <ParticleS />, que lee el progreso del bus.
export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);
  const label = useLocale() === "en" ? "compiling" : "compilando";

  useGSAP(
    () => {
      const html = document.documentElement;
      let seen = false;
      try {
        seen = sessionStorage.getItem(KEY) === "1";
      } catch {}

      // Fuera del inicio (por ejemplo en el blog) no hay intro: el script del layout
      // ya marcó la página como cargada. Lo guardamos para que al volver al inicio tampoco salga.
      if (html.hasAttribute("data-sciox-loaded")) {
        seen = true;
        try {
          sessionStorage.setItem(KEY, "1");
        } catch {}
      }

      // Ya lo vio en esta visita → no hay pantalla de carga
      if (seen) {
        html.setAttribute("data-sciox-loaded", "");
        preloaderBus.set({ phase: "skipped", p: 1 });
        return;
      }

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const pct = root.current!.querySelector(".pct")!;

      // Mientras carga no se puede hacer scroll
      const block = (e: Event) => e.preventDefault();
      window.addEventListener("wheel", block, { passive: false });
      window.addEventListener("touchmove", block, { passive: false });
      const release = () => {
        window.removeEventListener("wheel", block);
        window.removeEventListener("touchmove", block);
      };

      preloaderBus.set({ phase: "loading", p: 0 });
      const counter = { v: 0 };

      const tl = gsap.timeline({
        delay: 0.3, // le da un respiro a las partículas para arrancar
        onComplete: () => {
          release();
          try {
            sessionStorage.setItem(KEY, "1");
          } catch {}
          html.setAttribute("data-sciox-loaded", "");
          preloaderBus.set({ phase: "done" });
          setDone(true);
        },
      });

      // 1. El contador va de 0% a 100% y le avisa a las partículas
      tl.to(counter, {
        v: 100,
        duration: reduce ? 0.4 : DURATION,
        ease: "power1.inOut",
        onUpdate: () => {
          pct.textContent = `${Math.round(counter.v)}%`;
          preloaderBus.set({ p: counter.v / 100 });
        },
      });

      // Si la página todavía no terminó de cargar, espera en 100%
      tl.add(() => {
        if (document.readyState !== "complete") {
          tl.pause();
          window.addEventListener("load", () => tl.resume(), { once: true });
        }
      });

      // 2. Se va el texto y la S arranca su viaje a la portada
      tl.to(".loader-text", { opacity: 0, y: 10, duration: 0.3 });
      tl.add(() => preloaderBus.set({ phase: "landing" }));

      // 3. El fondo negro se desvanece mientras la S viaja (el viaje dura 1.5 s)
      tl.to(root.current, { backgroundColor: "rgba(8, 8, 8, 0)", duration: 1.2 });
      tl.to({}, { duration: 0.4 });

      return release;
    },
    { scope: root }
  );

  if (done) return null;

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="fixed inset-0 z-100 bg-sciox-black [html[data-sciox-loaded]_&]:hidden"
    >
      {/* Debajo de donde las partículas dibujan la S (centro de la pantalla) */}
      <p className="loader-text absolute inset-x-0 top-[calc(50%+90px)] text-center font-mono text-xs tracking-[0.3em] text-white/60 md:top-[calc(50%+125px)] md:text-sm">
        {label}… <span className="pct text-sciox-green">0%</span>
      </p>
    </div>
  );
}
