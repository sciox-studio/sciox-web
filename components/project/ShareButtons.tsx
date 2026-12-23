"use client";

import { useState } from "react";

// Botones para compartir la página: WhatsApp, LinkedIn, X y copiar enlace.
// Solo son enlaces a cada red (sin scripts de terceros), así la página sigue rápida y privada.

type Props = {
  url: string; // enlace completo de la página
  text: string; // mensaje que acompaña el enlace
  labels: { share: string; copy: string; copied: string };
};

const ICONS = {
  whatsapp: (
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.6-.3z" />
  ),
  linkedin: (
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4v11H3v-11zm7 0h3.8v1.5h.05c.53-1 1.84-2.05 3.8-2.05 4.05 0 4.8 2.67 4.8 6.14v5.41h-4v-4.8c0-1.15-.02-2.62-1.6-2.62-1.6 0-1.85 1.25-1.85 2.54v4.88h-4v-11z" />
  ),
  x: (
    <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.78L17.75 3zm-1.08 16.2h1.7L7.4 4.73H5.58L16.67 19.2z" />
  ),
  link: (
    <path d="M10.6 13.4a1 1 0 0 1 0-1.4l3.5-3.5a1 1 0 1 1 1.4 1.4L12 13.4a1 1 0 0 1-1.4 0zM8.5 19a4.5 4.5 0 0 1-3.2-7.7l2.1-2.1a1 1 0 1 1 1.4 1.4l-2.1 2.1a2.5 2.5 0 0 0 3.5 3.5l2.1-2.1a1 1 0 0 1 1.4 1.4l-2.1 2.1A4.5 4.5 0 0 1 8.5 19zm7-3.8a1 1 0 0 1-.7-1.7l2.1-2.1a2.5 2.5 0 0 0-3.5-3.5l-2.1 2.1a1 1 0 1 1-1.4-1.4L12 6.5a4.5 4.5 0 0 1 6.4 6.4l-2.1 2.1a1 1 0 0 1-.8.2z" />
  ),
};

const circle =
  "grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-white/50 transition hover:border-sciox-green/60 hover:text-sciox-green focus-visible:border-sciox-green focus-visible:text-sciox-green";

export default function ShareButtons({ url, text, labels }: Props) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(text);

  const links = [
    {
      name: "WhatsApp",
      href: `https://wa.me/?text=${t}%20${u}`,
      icon: ICONS.whatsapp,
    },
    {
      name: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
      icon: ICONS.linkedin,
    },
    {
      name: "X",
      href: `https://x.com/intent/post?text=${t}&url=${u}`,
      icon: ICONS.x,
    },
  ];

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Si el navegador no deja copiar, no pasa nada
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <span className="mr-1 font-mono text-xs tracking-wider text-white/40 uppercase">
        {labels.share}
      </span>
      {links.map((l) => (
        <a
          key={l.name}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${labels.share}: ${l.name}`}
          className={circle}
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="currentColor"
            aria-hidden="true"
          >
            {l.icon}
          </svg>
        </a>
      ))}
      <button
        type="button"
        onClick={copy}
        aria-label={labels.copy}
        className={`${circle} relative`}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="currentColor"
          aria-hidden="true"
        >
          {ICONS.link}
        </svg>
        {/* Aviso "¡Copiado!" por 2 segundos */}
        <span
          role="status"
          className={`pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 rounded-md bg-sciox-green px-2 py-1 font-mono text-[11px] whitespace-nowrap text-black transition ${
            copied ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"
          }`}
        >
          {copied ? labels.copied : ""}
        </span>
      </button>
    </div>
  );
}
