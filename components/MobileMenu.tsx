"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import NavAnchor from "./NavAnchor";

type Link = { href: string; label: string };

export default function MobileMenu({
  links,
  contactHref,
  contactLabel,
  labels,
}: {
  links: Link[];
  contactHref: string;
  contactLabel: string;
  labels: { open: string; close: string };
}) {
  const [open, setOpen] = useState(false);

  // Cerrar con la tecla Escape
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      {/* BOTÓN HAMBURGUESA: 3 líneas que se convierten en X */}
      <button
        onClick={() => setOpen(!open)}
        aria-label={open ? labels.close : labels.open}
        aria-expanded={open}
        className="relative z-50 flex h-10 w-10 flex-col items-center justify-center gap-1.5 md:hidden"
      >
        <span
          className={`h-0.5 w-6 transition duration-300 ${
            open ? "translate-y-2 rotate-45 bg-sciox-green" : "bg-white"
          }`}
        />
        <span
          className={`h-0.5 w-6 bg-white transition duration-300 ${open ? "opacity-0" : ""}`}
        />
        <span
          className={`h-0.5 w-6 transition duration-300 ${
            open ? "-translate-y-2 -rotate-45 bg-sciox-green" : "bg-white"
          }`}
        />
      </button>

      {/* PANTALLA COMPLETA: se dibuja en <body> con un portal */}
      {open &&
        createPortal(
          <div className="fixed inset-0 z-40 flex animate-fade-in flex-col justify-center bg-sciox-black/95 px-8 backdrop-blur-xl md:hidden">
            <nav className="space-y-8">
              {links.map((link, i) => (
                <NavAnchor
                  key={link.href}
                  href={link.href}
                  onClick={close}
                  className="block animate-fade-up"
                  style={{ animationDelay: `${100 + i * 80}ms` }}
                >
                  <span className="block font-mono text-xs tracking-[0.3em] text-sciox-green">
                    [0{i + 1}]
                  </span>
                  <span className="font-display text-3xl">{link.label}</span>
                </NavAnchor>
              ))}
            </nav>

            <NavAnchor
              href={contactHref}
              onClick={close}
              className="mt-14 inline-block w-fit animate-fade-up rounded-full bg-sciox-green px-8 py-3 text-sciox-black"
              style={{ animationDelay: `${100 + links.length * 80}ms` }}
            >
              {contactLabel} →
            </NavAnchor>
          </div>,
          document.body
        )}
    </>
  );
}
