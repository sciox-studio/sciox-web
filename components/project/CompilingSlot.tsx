"use client";

import { useEffect, useState } from "react";

// Espacio para algo que todavía no está hecho (por ejemplo, el tráiler).
// En vez de mostrar algo falso, se ve "compilando", como la terminal de Proyectos:
// la barra sube hasta 97 % y vuelve a empezar, nunca llega al 100 %.
export default function CompilingSlot({
  command,
  label,
  compiling,
}: {
  command: string;
  label: string;
  compiling: string;
}) {
  const [progress, setProgress] = useState(8);

  useEffect(() => {
    const id = setInterval(() => {
      setProgress((p) =>
        p >= 97 ? 8 : Math.min(97, p + Math.random() * 6 + 2),
      );
    }, 260);
    return () => clearInterval(id);
  }, []);

  const blocks = Math.round(progress / 5);
  const bar = "█".repeat(blocks) + "░".repeat(20 - blocks);

  return (
    <div className="flex h-full w-full flex-col font-mono text-sm">
      {/* Barra de ventana, como la terminal de Proyectos */}
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <span className="h-3 w-3 rounded-full bg-white/15" />
        <span className="h-3 w-3 rounded-full bg-white/15" />
        <span className="h-3 w-3 rounded-full bg-sciox-green/70" />
        <span className="ml-3 text-xs text-white/40">sciox — zsh</span>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
        <p>
          <span className="text-sciox-green">$</span> {command}
        </p>
        <p className="text-white/60">
          {compiling} <span className="text-sciox-green">{bar}</span>{" "}
          {Math.floor(progress)}%
        </p>
        <p className="flex items-center gap-2 text-white/40">
          <span className="h-2 w-2 animate-pulse rounded-full bg-sciox-green" />
          {label}
        </p>
      </div>
    </div>
  );
}
