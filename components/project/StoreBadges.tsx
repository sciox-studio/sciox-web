// App Store y Google Play en gris con "Próximamente".
// No son enlaces todavía: cuando el juego esté publicado se cambian por los enlaces reales.

function AppleIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M16.37 12.6c-.02-2.2 1.8-3.26 1.88-3.31-1.03-1.5-2.62-1.7-3.19-1.73-1.36-.14-2.65.8-3.34.8-.69 0-1.75-.78-2.88-.76-1.48.02-2.85.86-3.61 2.19-1.54 2.67-.39 6.62 1.11 8.79.73 1.06 1.6 2.25 2.75 2.2 1.1-.04 1.52-.71 2.85-.71 1.33 0 1.71.71 2.88.69 1.19-.02 1.94-1.08 2.66-2.14.84-1.23 1.19-2.42 1.21-2.48-.03-.01-2.31-.89-2.32-3.54zM14.18 6.13c.61-.74 1.02-1.76.91-2.78-.88.04-1.94.59-2.57 1.32-.56.65-1.06 1.69-.93 2.69.98.08 1.98-.5 2.59-1.23z" />
    </svg>
  );
}

function PlayStoreIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M4.6 2.3c-.3.3-.5.8-.5 1.4v16.6c0 .6.2 1.1.5 1.4l9.4-9.7-9.4-9.7zm10.4 10.7 2.9 3-11.4 6.5 8.5-9.5zm0-2-8.5-9.5L17.9 8l-2.9 3zm3.9.1 3 1.7c.9.5.9 1.4 0 1.9l-3 1.7-3.2-3.3 3.2-2z" />
    </svg>
  );
}

export default function StoreBadges({ soon }: { soon: string }) {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {[
        { name: "App Store", icon: <AppleIcon /> },
        { name: "Google Play", icon: <PlayStoreIcon /> },
      ].map((s) => (
        <span
          key={s.name}
          aria-disabled="true"
          className="flex cursor-default items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-3 text-white/40"
        >
          {s.icon}
          <span className="flex flex-col text-left leading-tight">
            <span className="font-mono text-[10px] tracking-wider uppercase">
              {soon}
            </span>
            <span className="text-base text-white/60">{s.name}</span>
          </span>
        </span>
      ))}
    </div>
  );
}
