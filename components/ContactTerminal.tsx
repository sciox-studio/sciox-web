"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { sendContact, type ContactState } from "@/actions/contact";

type Labels = {
  window: string;
  command: string;
  name: string;
  email: string;
  service: string;
  idea: string;
  namePlaceholder: string;
  emailPlaceholder: string;
  ideaPlaceholder: string;
  services: { value: string; label: string }[];
  submit: string;
  sending: string;
  success: string;
  error: string;
  failed: string;
};

const initialState: ContactState = { status: "idle" };

const inputClass =
  "flex-1 border-b border-white/10 bg-transparent pb-1 text-white caret-sciox-green outline-none placeholder:text-white/25 focus:border-sciox-green";

export default function ContactTerminal({ labels }: { labels: Labels }) {
  const [state, formAction, isPending] = useActionState(sendContact, initialState);
  const [progress, setProgress] = useState(0);
  const locale = useLocale(); // se manda con el formulario para que la confirmación llegue en el idioma de la web

  // Defensa contra robots: anotamos cuándo se abrió la página. Al enviar, ese dato viaja en
  // el campo oculto "t". Un robot que manda los datos sin abrir la página no lo tiene.
  const openedAt = useRef(0);
  const timeField = useRef<HTMLInputElement>(null);
  useEffect(() => {
    openedAt.current = Date.now();
  }, []);

  // Mientras se envía, la barra avanza hasta 90% (el último 10% llega con la respuesta)
  useEffect(() => {
    if (!isPending) return;
    const id = setInterval(() => {
      setProgress((p) => Math.min(90, p + Math.random() * 8 + 2));
    }, 80);
    return () => clearInterval(id);
  }, [isPending]);

  const sent = state.status === "success" && !isPending;
  // React 19 limpia el formulario después de enviarlo. Si falló, lo volvemos a llenar con lo que escribió
  const v = state.values;
  const shown = sent ? 100 : progress;
  const blocks = Math.round(shown / 5);
  const bar = "█".repeat(blocks) + "░".repeat(20 - blocks);

  return (
    <form
      action={formAction}
      onSubmit={() => {
        setProgress(0);
        // Se llena justo al enviar (React vacía el formulario después de cada envío)
        if (timeField.current) timeField.current.value = String(openedAt.current);
      }}
      className="rounded-2xl border border-white/10 bg-sciox-graphite/60 font-mono text-sm backdrop-blur-xl"
    >
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <span className="h-3 w-3 rounded-full bg-white/15" />
        <span className="h-3 w-3 rounded-full bg-white/15" />
        <span className="h-3 w-3 rounded-full bg-sciox-green/70" />
        <span className="ml-3 text-xs text-white/40">{labels.window}</span>
      </div>

      <div className="space-y-6 p-6 md:p-8">
        <input type="hidden" name="locale" value={locale} />
        <input ref={timeField} type="hidden" name="t" />
        {/* Trampa para bots: invisible para las personas. Si un robot la llena, el envío se ignora */}
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="absolute -left-[9999px] h-0 w-0 opacity-0"
        />
        <p>
          <span className="text-sciox-green">$</span> {labels.command}
        </p>

        <label className="flex flex-col gap-2 md:flex-row md:items-center">
          <span className="w-28 shrink-0 text-sciox-green">&gt; {labels.name}:</span>
          <input
            name="name"
            required
            defaultValue={v?.name}
            placeholder={labels.namePlaceholder}
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-2 md:flex-row md:items-center">
          <span className="w-28 shrink-0 text-sciox-green">&gt; {labels.email}:</span>
          <input
            name="email"
            type="email"
            required
            defaultValue={v?.email}
            placeholder={labels.emailPlaceholder}
            className={inputClass}
          />
        </label>

        <div className="flex flex-col gap-2 md:flex-row md:items-center">
          <span className="w-28 shrink-0 text-sciox-green">&gt; {labels.service}:</span>
          <div className="flex flex-wrap gap-2">
            {labels.services.map((s, i) => (
              <label
                key={s.value}
                className="cursor-pointer rounded-md border border-white/15 px-3 py-1 text-white/50 transition hover:text-white has-checked:border-sciox-green has-checked:bg-sciox-green/15 has-checked:text-sciox-green"
              >
                <input
                  type="radio"
                  name="service"
                  value={s.value}
                  defaultChecked={v ? v.service === s.value : i === 0}
                  className="sr-only"
                />
                [{s.label}]
              </label>
            ))}
          </div>
        </div>

        <label className="flex flex-col gap-2 md:flex-row md:items-start">
          <span className="w-28 shrink-0 text-sciox-green">&gt; {labels.idea}:</span>
          <textarea
            name="idea"
            required
            rows={3}
            defaultValue={v?.idea}
            placeholder={labels.ideaPlaceholder}
            className={`${inputClass} resize-none`}
          />
        </label>

        <button
          type="submit"
          disabled={isPending || sent}
          className="rounded-full bg-sciox-green px-8 py-3 font-sans text-sciox-black transition hover:brightness-110 disabled:opacity-50"
        >
          {labels.submit} →
        </button>

        {(isPending || sent) && (
          <p className="text-white/60">
            {labels.sending} <span className="text-sciox-green">{bar}</span> {Math.floor(shown)}%
          </p>
        )}
        {sent && <p className="text-sciox-green">✓ {labels.success}</p>}
        {state.status === "invalid" && !isPending && <p className="text-red-400">✗ {labels.error}</p>}
        {state.status === "failed" && !isPending && (
          <p className="text-red-400">
            ✗ {labels.failed}{" "}
            <a href="mailto:direccion@sciox.studio" className="underline hover:text-sciox-green">
              direccion@sciox.studio
            </a>
          </p>
        )}
      </div>
    </form>
  );
}
