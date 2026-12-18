"use client";

import { useEffect, useRef } from "react";

// La S de vidrio llena de gel: la MISMA imagen del preloader,
// así cuando el preloader "aterriza" encaja exacto.
export default function HeroS() {
  const tilt = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = tilt.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const noHover = window.matchMedia("(hover: none)").matches; // celular / tablet
    const target = { x: 0, y: 0 }; // hacia dónde quiere inclinarse (-1 a 1)
    const current = { x: 0, y: 0 }; // dónde está ahora (se acerca suave al target)
    let raf = 0;
    let visible = true;

    // En computador: se inclina hacia donde está el mouse
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const loop = (t: number) => {
      raf = 0;
      if (!visible) return;
      const s = t / 1000;

      // En celular no hay mouse: se mece sola, despacio
      if (noHover) {
        target.x = Math.sin(s * 0.6) * 0.5;
        target.y = Math.cos(s * 0.5) * 0.4;
      }

      // lerp: cada frame avanza un 6% hacia el target → movimiento suave
      current.x += (target.x - current.x) * 0.06;
      current.y += (target.y - current.y) * 0.06;

      const float = Math.sin(s * 1.1) * 10; // flota arriba y abajo
      el.style.transform = `translateY(${float}px) rotateY(${current.x * 10}deg) rotateX(${-current.y * 8}deg)`;

      raf = requestAnimationFrame(loop);
    };

    // Solo se anima cuando la portada está en pantalla (ahorra batería)
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    });

    window.addEventListener("pointermove", onMove);
    observer.observe(el);
    raf = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("pointermove", onMove);
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-50 md:opacity-100">
      {/* data-hero-s: el preloader busca este elemento para saber dónde aterrizar */}
      <div
        data-hero-s
        className="absolute top-[38%] left-[119%] aspect-900/738 h-[71svh] -translate-x-1/2 -translate-y-1/2 perspective-[1200px] md:top-[57%] md:left-[88%] md:h-[92vh]"
      >
        {/* El gel "respira": un resplandor verde que sube y baja */}
        <div className="absolute inset-[10%] animate-pulse rounded-full blur-3xl [animation-duration:4s] [background:radial-gradient(closest-side,rgba(57,255,136,0.3),transparent)]" />

        <div ref={tilt} className="relative h-full w-full will-change-transform">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/s-llena.webp" alt="" width={900} height={738} className="h-full w-full" />
        </div>
      </div>
    </div>
  );
}
