"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

type Project = {
  slug: string;
  name: string;
  type: string;
  status: string;
  description: string;
  image: string;
};

type Phase = "idle" | "typing" | "compiling" | "done";

export default function ProjectsTerminal({
  projects,
  labels,
}: {
  projects: Project[];
  labels: { compiling: string; success: string; waiting: string };
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [typed, setTyped] = useState("");
  const [progress, setProgress] = useState(0);

  const project = projects[index];

  // Arranca cuando la terminal aparece en pantalla (una sola vez)
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setPhase("typing");
        observer.disconnect();
      }
    }, { threshold: 0.15 }); // 15%: basta con que se asome (antes 40% y en pantallas bajitas nunca pasaba)
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // La máquina de estados
  useEffect(() => {
    if (phase === "typing") {
      const command = `sciox run ${project.slug}`;
      let i = 0;
      const id = setInterval(() => {
        i++;
        setTyped(command.slice(0, i));
        if (i >= command.length) {
          clearInterval(id);
          setPhase("compiling");
        }
      }, 45);
      return () => clearInterval(id);
    }

    if (phase === "compiling") {
      let p = 0;
      const id = setInterval(() => {
        p = Math.min(100, p + Math.random() * 6 + 2);
        setProgress(p);
        if (p >= 100) {
          clearInterval(id);
          setPhase("done");
        }
      }, 50);
      return () => clearInterval(id);
    }

    if (phase === "done") {
      const id = setTimeout(() => run((index + 1) % projects.length), 6000);
      return () => clearTimeout(id);
    }
  }, [phase, index]); // eslint-disable-line react-hooks/exhaustive-deps

  // Reinicia la secuencia con el proyecto elegido
  function run(i: number) {
    setIndex(i);
    setTyped("");
    setProgress(0);
    setPhase("typing");
  }

  const blocks = Math.round(progress / 5);
  const bar = "█".repeat(blocks) + "░".repeat(20 - blocks);
  const isDone = phase === "done";

  return (
    <div ref={ref} className="grid items-stretch gap-6 md:grid-cols-2">
      {/* TERMINAL */}
      <div className="rounded-2xl border border-white/10 bg-sciox-graphite/60 font-mono text-sm backdrop-blur-xl">
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
          <span className="h-3 w-3 rounded-full bg-white/15" />
          <span className="h-3 w-3 rounded-full bg-white/15" />
          <span className="h-3 w-3 rounded-full bg-sciox-green/70" />
          <span className="ml-3 text-xs text-white/40">sciox — zsh</span>
        </div>

        <div className="min-h-56 space-y-2 p-6">
          <p>
            <span className="text-sciox-green">$</span> {typed}
            {phase === "typing" && <span className="animate-pulse">▋</span>}
          </p>

          {(phase === "compiling" || isDone) && (
            <p className="text-white/60">
              {labels.compiling} <span className="text-sciox-green">{bar}</span>{" "}
              {Math.floor(progress)}%
            </p>
          )}

          {isDone && <p className="text-sciox-green">✓ {labels.success}</p>}
        </div>

        <div className="flex flex-wrap gap-2 border-t border-white/10 p-4">
          {projects.map((p, i) => (
            <button
              key={p.slug}
              onClick={() => run(i)}
              className={`rounded-md px-3 py-1 text-xs transition ${
                i === index
                  ? "bg-sciox-green/15 text-sciox-green"
                  : "text-white/40 hover:text-white"
              }`}
            >
              {p.slug}
            </button>
          ))}
        </div>
      </div>

      {/* VISTA PREVIA DEL PROYECTO */}
      <div className="relative flex min-h-72 md:min-h-96 flex-col justify-end overflow-hidden rounded-2xl border border-white/10 bg-sciox-deep/40 p-8">
        {/* Imagen de fondo: mientras compila se ve borrosa y oscura; al terminar, nítida */}
        <Image
          key={project.slug}
          src={project.image}
          alt={project.name}
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          className={`object-cover object-[75%_center] transition-all duration-1000 ${
            isDone ? "scale-100 opacity-100 blur-0" : "scale-110 opacity-30 blur-md"
          }`}
        />

        {/* Degradado: oscurece la parte de abajo para que el texto se lea */}
        <div className="absolute inset-0 bg-linear-to-t from-sciox-black via-sciox-black/40 to-transparent" />

        {!isDone && (
          <p className="absolute inset-0 m-auto flex h-fit items-center justify-center gap-2 font-mono text-sm text-white/60">
            <span className="h-2 w-2 animate-pulse rounded-full bg-sciox-green" />
            {labels.waiting}
          </p>
        )}

        <div
          className={`relative transition-all duration-700 ${
            isDone ? "translate-y-0 opacity-100 blur-0" : "translate-y-6 opacity-0 blur-sm"
          }`}
        >
          <span className="inline-flex items-center gap-2 text-xs tracking-[0.2em] text-sciox-green uppercase">
            <span className="h-2 w-2 animate-pulse rounded-full bg-sciox-green" />
            {project.status}
          </span>
          <h3 className="mt-6 font-display text-3xl md:text-4xl">{project.name}</h3>
          <p className="mt-2 text-white/50">{project.type}</p>
          <p className="mt-6 max-w-md text-white/70">{project.description}</p>
        </div>
      </div>
    </div>
  );
}