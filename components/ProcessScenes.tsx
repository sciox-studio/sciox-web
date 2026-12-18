"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Step = { label: string; title: string; text: string };

export default function ProcessScenes({ steps }: { steps: Step[] }) {
  const container = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const scenes = gsap.utils.toArray<HTMLElement>(".scene");

      // Una línea de tiempo controlada por el scroll
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container.current,
          start: "top top", // empieza cuando la sección toca el borde de arriba
          end: `+=${steps.length * 100}%`, // dura 4 pantallas de scroll
          scrub: 1, // la animación sigue al scroll (con 1 s de suavidad)
          pin: true, // la sección se queda FIJA mientras tanto
        },
      });

      scenes.forEach((scene, i) => {
        const items = scene.querySelectorAll(".reveal");

        // Las escenas 2, 3 y 4 empiezan escondidas debajo de su "ranura"
        if (i > 0) {
          gsap.set(items, { yPercent: 120, opacity: 0 });
          tl.to(items, { yPercent: 0, opacity: 1, stagger: 0.06, duration: 0.6 });
        }

        // Pausa para que se alcance a leer
        tl.to({}, { duration: 0.8 });

        // Todas menos la última salen hacia arriba
        if (i < scenes.length - 1) {
          tl.to(items, { yPercent: -120, opacity: 0, stagger: 0.04, duration: 0.5 });
        }
      });

      // La barra de progreso se llena durante toda la línea de tiempo
      tl.fromTo(
        ".progress-bar",
        { scaleX: 0 },
        { scaleX: 1, ease: "none", duration: tl.duration() },
        0
      );
    },
    { scope: container }
  );

  return (
    <section ref={container} className="relative h-svh overflow-hidden">
      {steps.map((step, i) => (
        <div
          key={step.label}
          className="scene absolute inset-0 mx-auto flex max-w-7xl flex-col justify-center px-6"
        >
          <span className="block overflow-hidden">
            <span className="reveal block font-mono text-xs tracking-[0.3em] text-sciox-green md:text-sm">
              [0{i + 1}] {step.label}
            </span>
          </span>

          <h2 className="mt-6 font-display text-4xl leading-[1.1] uppercase sm:text-6xl md:text-8xl">
            {step.title.split(" ").map((word, j) => (
              // Cada palabra vive en una "ranura" con overflow-hidden:
              // al subir, parece que sale de una rendija
              <span key={j} className="inline-block overflow-hidden pb-1 align-bottom">
                <span className="reveal inline-block">{word}&nbsp;</span>
              </span>
            ))}
          </h2>

          <span className="mt-8 block max-w-md overflow-hidden">
            <span className="reveal block text-lg text-white/60">{step.text}</span>
          </span>
        </div>
      ))}

      {/* Barra de progreso */}
      <div className="absolute inset-x-6 bottom-10 mx-auto h-px max-w-7xl bg-white/10">
        <div className="progress-bar h-full origin-left scale-x-0 bg-sciox-green" />
      </div>
    </section>
  );
}
