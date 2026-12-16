"use client";

import { useRef } from "react";

export default function GlowCard({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--y", `${e.clientY - rect.top}px`);
  };

  const handleLeave = () => {
    ref.current?.style.setProperty("--x", "-500px");
    ref.current?.style.setProperty("--y", "-500px");
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="group relative rounded-3xl p-px"
      style={{
        background:
          "radial-gradient(300px circle at var(--x, -500px) var(--y, -500px), rgba(57,255,136,0.6), rgba(255,255,255,0.08) 60%)",
      }}
    >
      <div className="relative h-full rounded-3xl bg-sciox-black/90 p-8 backdrop-blur-xl">
        {/* Brillo suave por dentro, solo al pasar el mouse */}
        <div
          className="pointer-events-none absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background:
              "radial-gradient(400px circle at var(--x) var(--y), rgba(57,255,136,0.08), transparent 40%)",
          }}
        />
        <div className="relative">{children}</div>
      </div>
    </div>
  );
}