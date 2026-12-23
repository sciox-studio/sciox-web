"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Props = {
  image: string;
  imageAlt: string; // descripción de la imagen para Google y lectores de pantalla
  eyebrow: string;
  title: string;
  tagline: string;
  scroll: string;
};

// Portada del proyecto: el arte a pantalla completa, el título aparece por partes
// y, al bajar, la imagen se aleja despacio mientras el texto se desvanece.
export default function ProjectHero({
  image,
  imageAlt,
  eyebrow,
  title,
  tagline,
  scroll,
}: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.from(".hero-img", {
        scale: 1.15,
        duration: 2.4,
        ease: "power2.out",
      });
      gsap.from(".hero-in", {
        y: 40,
        opacity: 0,
        duration: 1,
        stagger: 0.12,
        ease: "power3.out",
        delay: 0.2,
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ref.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
      tl.to(".hero-img", { yPercent: 12, scale: 1.08, ease: "none" }, 0);
      tl.to(".hero-text", { yPercent: -30, opacity: 0, ease: "none" }, 0);
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      className="relative flex h-svh items-end overflow-hidden md:items-center"
    >
      <div className="hero-img absolute inset-0">
        <Image
          src={image}
          alt={imageAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover object-[70%_center]"
        />
      </div>
      {/* Degradados: oscurecen la izquierda y abajo para que el texto se lea */}
      <div className="absolute inset-0 bg-linear-to-r from-sciox-black via-sciox-black/60 to-transparent" />
      <div className="absolute inset-0 bg-linear-to-t from-sciox-black via-transparent to-sciox-black/40" />

      <div className="hero-text relative z-10 mx-auto w-full max-w-7xl px-6 pb-36 md:pb-0">
        <p className="hero-in font-mono text-xs tracking-[0.3em] text-sciox-green md:text-sm">
          {eyebrow}
        </p>
        <h1 className="hero-in mt-6 max-w-3xl font-display text-4xl leading-[1.1] uppercase sm:text-6xl md:text-7xl">
          {title}
        </h1>
        <p className="hero-in mt-6 max-w-md text-lg text-white/70">{tagline}</p>
      </div>

      {/* Indicador de scroll */}
      <div className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-3 font-mono text-[10px] tracking-[0.3em] text-white/50 uppercase">
        <span className="flex h-9 w-5 justify-center rounded-full border border-white/30 pt-1.5">
          <span className="h-2 w-0.5 animate-bounce rounded-full bg-sciox-green" />
        </span>
        {scroll}
      </div>
    </section>
  );
}
