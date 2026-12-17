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
            aria-label={`LinkedIn de ${name}`}
            className="shrink-0 rounded-md border border-white/15 px-2.5 py-1 text-xs font-bold transition hover:border-sciox-green hover:text-sciox-green"
          >
            in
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
