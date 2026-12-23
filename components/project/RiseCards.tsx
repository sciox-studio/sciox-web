"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Card = { title: string; tech: string; text: string };

// Íconos geométricos (viewBox 100 × 100). Empiezan como una línea fina y,
// al bajar, "se levantan": aparecen capas que les dan volumen y un brillo verde.
const ICONS = [
  // Dos rombos: una app, dos tiendas
  "M50 8 L80 38 L50 68 L20 38 Z M50 34 L84 68 L50 92 L28 76 L38 68 L50 78 L66 66 L50 50 Z",
  // Arco con un punto: la nube que guarda tu partida
  "M50 14 A36 36 0 1 1 18 66 L32 58 A20 20 0 1 0 50 30 Z M46 42 h10 v10 h-10 Z",
  // Llama: el arte que cobra vida
  "M52 8 C60 28 82 38 80 62 C78 82 64 92 50 92 C34 92 20 80 22 62 C24 48 34 42 38 30 C42 42 46 46 50 48 C54 36 56 22 52 8 Z",
];

const LAYERS = 12; // capas del volumen

function RiseIcon({ d }: { d: string }) {
  return (
    <div className="rise-icon relative h-36 w-36 [--p:0]">
      {/* Volumen: copias más oscuras que se separan en diagonal */}
      {Array.from({ length: LAYERS }, (_, i) => (
        <svg
          key={i}
          viewBox="0 0 100 100"
          className="absolute inset-0 h-full w-full"
          style={{
            transform: `translate(calc(var(--p) * ${i * 0.9}px), calc(var(--p) * ${i * 1.3}px))`,
            opacity: `calc(var(--p) * ${1 - i / (LAYERS * 1.4)})`,
            zIndex: LAYERS - i,
          }}
          aria-hidden="true"
        >
          <path
            d={d}
            fill={`hsl(146 ${60 - i * 3}% ${22 - i}%)`}
            fillRule="evenodd"
          />
        </svg>
      ))}

      {/* Cara de arriba: verde con brillo, aparece con el scroll */}
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 h-full w-full"
        style={{
          zIndex: LAYERS + 1,
          opacity: "var(--p)",
          filter:
            "drop-shadow(0 0 calc(var(--p) * 18px) rgba(57,255,136,0.55))",
        }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="rise-face" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d9ffe9" />
            <stop offset="45%" stopColor="#39FF88" />
            <stop offset="100%" stopColor="#14843f" />
          </linearGradient>
        </defs>
        <path d={d} fill="url(#rise-face)" fillRule="evenodd" />
      </svg>

      {/* Contorno: la línea fina del principio */}
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 h-full w-full"
        style={{ zIndex: LAYERS + 2, opacity: "calc(1 - var(--p) * 0.8)" }}
        aria-hidden="true"
      >
        <path
          d={d}
          fill="none"
          stroke="rgba(255,255,255,0.55)"
          strokeWidth="1"
          fillRule="evenodd"
        />
      </svg>
    </div>
  );
}

export default function RiseCards({ cards }: { cards: Card[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      // Cada ícono se levanta mientras su tarjeta sube por la pantalla
      gsap.utils.toArray<HTMLElement>(".rise-card").forEach((card) => {
        gsap.to(card.querySelector(".rise-icon"), {
          "--p": 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: card,
            start: "top 85%",
            end: "top 35%",
            scrub: 0.6,
          },
        });
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className="grid gap-6 md:grid-cols-3">
      {cards.map((card, i) => (
        <article
          key={card.title}
          className="rise-card group flex flex-col rounded-3xl border border-white/10 bg-white/[0.02] p-8 transition duration-500 hover:border-sciox-green/40"
        >
          <div className="flex h-56 items-center justify-center">
            <RiseIcon d={ICONS[i % ICONS.length]} />
          </div>
          <p className="mt-6 font-mono text-xs tracking-wider text-sciox-green">
            {card.tech}
          </p>
          <h3 className="mt-2 text-2xl">{card.title}</h3>
          <p className="mt-3 text-white/60">{card.text}</p>
        </article>
      ))}
    </div>
  );
}
