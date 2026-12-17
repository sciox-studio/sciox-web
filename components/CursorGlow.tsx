"use client";

import { useEffect, useRef } from "react";

export default function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // ¿Pantalla táctil (celular/tablet)? ¿El usuario pidió menos movimiento?
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // En celular el glow es más pequeño e intenso
    el.style.setProperty("--size", isTouch ? "340px" : "600px");
    el.style.setProperty("--alpha", isTouch ? "0.2" : "0.12");

    // Hacia dónde va el glow (target) y dónde está ahora (x, y)
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 3;
    let x = targetX;
    let y = targetY;
    let lastInput = -Infinity;
    let raf = 0;

    // Mouse en escritorio y DEDO en celular (pointer cubre los dos)
    const handlePointer = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      lastInput = performance.now();
    };

    const loop = (t: number) => {
      // En celular, si nadie toca la pantalla por 2 s, el glow flota solo
      if (isTouch && !reduceMotion && t - lastInput > 2000) {
        targetX = window.innerWidth * (0.5 + 0.35 * Math.sin(t / 3000));
        targetY = window.innerHeight * (0.4 + 0.25 * Math.sin(t / 2300));
      }

      // Se acerca un 8% por fotograma → movimiento suave
      x += (targetX - x) * 0.08;
      y += (targetY - y) * 0.08;
      el.style.setProperty("--x", `${x}px`);
      el.style.setProperty("--y", `${y}px`);

      raf = requestAnimationFrame(loop);
    };

    window.addEventListener("pointermove", handlePointer);
    window.addEventListener("pointerdown", handlePointer);
    raf = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("pointermove", handlePointer);
      window.removeEventListener("pointerdown", handlePointer);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0"
      style={{
        background:
          "radial-gradient(var(--size, 600px) circle at var(--x, 50%) var(--y, 30%), rgba(57, 255, 136, var(--alpha, 0.12)), transparent 40%)",
      }}
    />
  );
}
