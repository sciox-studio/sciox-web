"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Tres celulares sobre el arte del juego desenfocado ("carátulas al fondo").
// Al bajar, cada celular se mueve a una velocidad distinta (parallax).
export default function PhoneShowcase({
  screens,
  background,
}: {
  screens: { src: string; alt: string }[]; // alt = descripción de cada pantalla, para Google y accesibilidad
  background: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const speeds = [60, -40, 90];
      gsap.utils.toArray<HTMLElement>(".showcase-phone").forEach((phone, i) => {
        gsap.fromTo(
          phone,
          { y: speeds[i % speeds.length] },
          {
            y: -speeds[i % speeds.length],
            ease: "none",
            scrollTrigger: {
              trigger: ref.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
    },
    { scope: ref },
  );

  return (
    <div
      ref={ref}
      className="relative overflow-hidden rounded-3xl border border-white/10 px-6 py-20 md:py-28"
    >
      {/* Fondo: el arte del juego, desenfocado y oscuro */}
      <Image
        src={background}
        alt=""
        fill
        sizes="100vw"
        className="scale-110 object-cover opacity-50 blur-2xl"
      />
      <div className="absolute inset-0 bg-sciox-black/50" />

      <div className="relative flex items-center justify-center gap-4 md:gap-10">
        {screens.map(({ src, alt }, i) => (
          <div
            key={src}
            className={`showcase-phone relative aspect-[390/844] shrink-0 rounded-[2rem] border-[5px] border-[#1c1e1d] bg-black shadow-[0_40px_80px_-20px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,255,255,0.08)] ${
              // Con 3 celulares el del medio es más grande; con 1 o 2, todos iguales
              screens.length !== 3
                ? "w-36 sm:w-52 md:w-64"
                : i === 1
                  ? "z-10 w-40 sm:w-56 md:w-64"
                  : "w-28 opacity-90 sm:w-44 md:w-56"
            }`}
          >
            <div className="absolute inset-0 overflow-hidden rounded-[1.7rem]">
              <Image
                src={src}
                alt={alt}
                fill
                sizes="(min-width: 768px) 260px, 160px"
                className="object-cover"
              />
            </div>
            <div className="absolute top-2 left-1/2 h-4 w-14 -translate-x-1/2 rounded-full bg-black" />
          </div>
        ))}
      </div>
    </div>
  );
}
