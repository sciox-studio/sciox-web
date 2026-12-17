import Image from "next/image";

type Props = {
  variable: string;
  name: string;
  role: string;
  stack: string[];
  superpower: string;
  photo?: string;
  linkedin?: string;
};

export default function TeamCard({
  variable,
  name,
  role,
  stack,
  superpower,
  photo,
  linkedin,
}: Props) {
  return (
    <div className="group overflow-hidden rounded-2xl border border-white/10 bg-sciox-graphite/60 backdrop-blur-xl">
      {/* FOTO */}
      <div className="relative aspect-16/10 md:aspect-4/3 overflow-hidden">
        {photo ? (
          <Image
            src={photo}
            alt={name}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover object-top grayscale transition duration-700 group-hover:grayscale-0"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-sciox-deep font-display text-8xl text-sciox-green/40">
            {name.charAt(0)}
          </div>
        )}

        {/* Filtro verde Sciox: desaparece al pasar el mouse */}
        <div className="absolute inset-0 bg-sciox-green opacity-60 mix-blend-multiply transition-opacity duration-700 group-hover:opacity-0" />

        {/* Línea de escáner */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1/3 bg-linear-to-b from-transparent via-sciox-green/40 to-transparent opacity-0 group-hover:animate-scan" />
      </div>

      {/* PERFIL COMO CÓDIGO */}
      <div className="space-y-1 p-6 font-mono text-sm">
        <p>
          <span className="text-sciox-green">const</span> {variable} = {"{"}
        </p>
        <p className="pl-4 text-white/60">
          role: <span className="text-white">&quot;{role}&quot;</span>,
        </p>
        <p className="pl-4 text-white/60">
          stack: [<span className="text-white">{stack.map((s) => `"${s}"`).join(", ")}</span>],
        </p>
        <p className="pl-4 text-white/60">
          superpower: <span className="text-sciox-green">&quot;{superpower}&quot;</span>
        </p>
        <p>{"}"}</p>
      </div>

      {/* NOMBRE + LINKEDIN */}
      <div className="flex items-center justify-between border-t border-white/10 px-6 py-4">
        <span className="text-lg">{name}</span>
        {linkedin && (
          <a
            href={linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`LinkedIn de ${name}`}
            className="rounded-md border border-white/15 px-2.5 py-1 text-xs font-bold transition hover:border-sciox-green hover:text-sciox-green"
          >
            in
          </a>
        )}
      </div>
    </div>
  );
}