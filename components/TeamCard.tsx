import Image from "next/image";

type Props = {
  variable: string;
  name: string;
  role: string;
  stack: string[];
  superpower: string;
  photo?: string;
  linkedin?: string;
  linkedinLabel?: string;
};

export default function TeamCard({
  variable,
  name,
  role,
  stack,
  superpower,
  photo,
  linkedin,
  linkedinLabel,
}: Props) {
  return (
    <div className="group rounded-2xl border border-white/10 bg-sciox-graphite/60 p-6 backdrop-blur-xl transition duration-500 hover:border-sciox-green/40">
      {/* CABECERA: foto pequeña + nombre + rol + LinkedIn */}
      <div className="flex items-center gap-4">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl ring-1 ring-white/10 transition duration-500 group-hover:ring-sciox-green/60">
          {photo ? (
            <Image
              src={photo}
              alt={name}
              fill
              sizes="80px"
              className="object-cover object-top grayscale transition duration-700 group-hover:grayscale-0"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-sciox-deep font-display text-3xl text-sciox-green/60">
              {name.charAt(0)}
            </div>
          )}

          {/* Línea de escáner al pasar el mouse */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-linear-to-b from-transparent via-sciox-green/50 to-transparent opacity-0 group-hover:animate-scan" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-lg">{name}</p>
          <p className="text-sm text-white/50">{role}</p>
        </div>

        {linkedin && (
          <a
            href={linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={linkedinLabel ?? `LinkedIn · ${name}`}
            className="flex shrink-0 items-center gap-2 rounded-md border border-white/15 px-3 py-1.5 text-xs transition hover:border-sciox-green hover:text-sciox-green"
          >
            {/* Ícono oficial de LinkedIn (SVG): se ve nítido en cualquier tamaño */}
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
              <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
            </svg>
            <span className="hidden sm:inline">LinkedIn</span>
          </a>
        )}
      </div>

      {/* PERFIL COMO CÓDIGO */}
      <div className="mt-6 space-y-1 rounded-xl bg-sciox-black/60 p-4 font-mono text-xs md:text-sm">
        <p>
          <span className="text-sciox-green">const</span> {variable} = {"{"}
        </p>
        <p className="pl-4 text-white/60">
          stack: [<span className="text-white">{stack.map((s) => `"${s}"`).join(", ")}</span>],
        </p>
        <p className="pl-4 text-white/60">
          superpower: <span className="text-sciox-green">&quot;{superpower}&quot;</span>
        </p>
        <p>{"}"}</p>
      </div>
    </div>
  );
}
