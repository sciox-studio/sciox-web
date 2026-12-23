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
  href?: string; // si tiene página propia, aparece el botón "Ver proyecto"
};

type Phase = "idle" | "typing" | "compiling" | "done";

// Tiempos de la animación (en milisegundos)
const TYPE_MS = 22; // por cada letra del comando (antes 45)
const TICK_MS = 45; // cada cuánto sube la barra
const SHOW_MS = 9000; // cuánto se queda cada proyecto en pantalla (antes 6000)

export default function ProjectsTerminal({
  projects,
  labels,
}: {
  projects: Project[];
  labels: {
    compiling: string;
    success: string;
    waiting: string;
    viewProject: string;
  };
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
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setPhase("typing");
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    ); // 15%: basta con que se asome (antes 40% y en pantallas bajitas nunca pasaba)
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
      }, TYPE_MS);
      return () => clearInterval(id);
    }

    if (phase === "compiling") {
      let p = 0;
      const id = setInterval(() => {
        p = Math.min(100, p + Math.random() * 5 + 5); // entre 5% y 10% por paso: ~0.7 s
        setProgress(p);
        if (p >= 100) {
          clearInterval(id);
          setPhase("done");
        }
      }, TICK_MS);
      return () => clearInterval(id);
    }

    if (phase === "done") {
      const id = setTimeout(() => run((index + 1) % projects.length), SHOW_MS);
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
  // La imagen se aclara junto con la barra: 0 = borrosa y oscura, 1 = nítida
  const reveal = isDone ? 1 : phase === "compiling" ? progress / 100 : 0;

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

          {/* "Ver proyecto": solo en los proyectos que tienen página propia */}
          {isDone && project.href && (
            <a
              href={project.href}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-sciox-green/50 bg-sciox-green/10 px-4 py-2 text-sciox-green transition hover:bg-sciox-green hover:text-black"
            >
              {labels.viewProject} →
            </a>
          )}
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
        {/* Imágenes de fondo: se cargan todas desde el principio (así el cambio de proyecto
            es inmediato) y solo se ve la del proyecto actual. Se aclaran con la barra de %. */}
        {projects.map((p, i) => {
          const active = i === index;
          const r = active ? reveal : 0;
          return (
            <Image
              key={p.slug}
              src={p.image}
              alt={active ? p.name : ""}
              aria-hidden={!active}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover object-[75%_center] transition-[opacity,filter,transform] duration-300 ease-out"
              style={{
                opacity: active ? 0.3 + 0.7 * r : 0,
                filter: `blur(${(1 - r) * 12}px)`,
                transform: `scale(${1.1 - 0.1 * r})`,
              }}
            />
          );
        })}

        {/* Degradado: oscurece la parte de abajo para que el texto se lea */}
        <div className="absolute inset-0 bg-linear-to-t from-sciox-black via-sciox-black/40 to-transparent" />

        {/* "Compilando vista previa..." solo mientras se escribe el comando */}
        {(phase === "idle" || phase === "typing") && (
          <p className="absolute inset-0 m-auto flex h-fit items-center justify-center gap-2 font-mono text-sm text-white/60">
            <span className="h-2 w-2 animate-pulse rounded-full bg-sciox-green" />
            {labels.waiting}
          </p>
        )}

        <div
          className={`relative transition-all duration-700 ${
            isDone
              ? "translate-y-0 opacity-100 blur-0"
              : "translate-y-6 opacity-0 blur-sm"
          }`}
        >
          <span className="inline-flex items-center gap-2 text-xs tracking-[0.2em] text-sciox-green uppercase">
            <span className="h-2 w-2 animate-pulse rounded-full bg-sciox-green" />
            {project.status}
          </span>
          <h3 className="mt-6 font-display text-3xl md:text-4xl">
            {project.name}
          </h3>
          <p className="mt-2 text-white/50">{project.type}</p>
          <p className="mt-6 max-w-md text-white/70">{project.description}</p>
        </div>
      </div>
    </div>
  );
}
