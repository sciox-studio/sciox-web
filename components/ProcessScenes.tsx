"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import ProcessKeys from "./ProcessKeys";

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
        tl.addLabel(`paso${i}`); // aquí empieza el paso i: lo usamos para oprimir su tecla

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

      // Teclas: en cada paso se hunde la suya y se ilumina; la anterior vuelve a subir
      // y su texto queda verde, como "paso hecho". Con scrub, al subir el scroll se deshace solo.
      const GREEN_TOP = "radial-gradient(ellipse 75% 70% at 50% 46%, #2ff07e 55%, #7dffb4 100%)";
      const keyEl = (i: number) => container.current?.querySelector<HTMLElement>(`.process-key-${i}`);

      steps.forEach((_, i) => {
        const key = keyEl(i);
        if (!key) return;
        const h = Number(key.dataset.h); // altura de esta tecla
        const top = key.querySelector(".key-top");
        const at = `paso${i}`;

        // Se enciende su borde de luz
        tl.to(key.querySelector(".key-ring"), { opacity: 1, duration: 0.25 }, at);
        // Se hunde hasta un tercio de su altura
        tl.to(key, { "--d": `${h * 0.3}px`, duration: 0.25, ease: "power2.in" }, at);
        if (i < steps.length - 1) {
          tl.to(top, { background: GREEN_TOP, color: "#0B0B0C", duration: 0.25 }, at);
        } else {
          // El Enter de vidrio: la S de neón de adentro se enciende por completo
          tl.to(key.querySelector(".neon-s"), { opacity: 1, scale: 1.08, duration: 0.3 }, at);
          tl.to(top, { boxShadow: "inset 0 0 40px rgba(57,255,136,0.35), 0 0 60px 8px rgba(57,255,136,0.35)", duration: 0.3 }, at);
        }

        // La tecla anterior vuelve a subir, a su color, con el texto verde: "paso hecho"
        const prev = i > 0 ? keyEl(i - 1) : null;
        if (prev) {
          tl.to(prev, { "--d": `${prev.dataset.h}px`, duration: 0.25, ease: "power2.out" }, at);
          tl.to(
            prev.querySelector(".key-top"),
            { background: prev.dataset.top, color: prev.dataset.done, duration: 0.25 },
            at
          );
          // El borde queda encendido suave: "paso hecho"
          tl.to(prev.querySelector(".key-ring"), { opacity: 0.4, duration: 0.25 }, at);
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
          className="scene absolute inset-0 mx-auto flex max-w-7xl flex-col justify-end px-6 pb-24 md:justify-center md:pb-0 md:pl-[52%]"
        >
          <span className="block overflow-hidden">
            <span className="reveal block font-mono text-xs tracking-[0.3em] text-sciox-green md:text-sm">
              [0{i + 1}] {step.label}
            </span>
          </span>

          <h2 className="mt-6 font-display text-4xl leading-[1.1] uppercase sm:text-6xl md:text-5xl xl:text-6xl">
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

      {/* Teclado 3D: a la izquierda en computador (el hero ya tiene la S a la derecha), arriba en celular */}
      <div className="absolute inset-x-0 top-[13%] flex justify-center md:inset-x-auto md:top-0 md:left-0 md:bottom-0 md:w-1/2 md:items-center md:pl-12">
        <div className="scale-[0.52] sm:scale-75 md:scale-[0.7] lg:scale-[0.8] xl:scale-90 2xl:scale-100">
          <ProcessKeys />
        </div>
      </div>

      {/* Barra de progreso */}
      <div className="absolute inset-x-6 bottom-10 mx-auto h-px max-w-7xl bg-white/10">
        <div className="progress-bar h-full origin-left scale-x-0 bg-sciox-green" />
      </div>
    </section>
  );
}
