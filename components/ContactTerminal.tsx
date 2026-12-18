"use client";

import { useActionState, useEffect, useState } from "react";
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
};

const initialState: ContactState = { status: "idle" };

const inputClass =
  "flex-1 border-b border-white/10 bg-transparent pb-1 text-white caret-sciox-green outline-none placeholder:text-white/25 focus:border-sciox-green";

export default function ContactTerminal({ labels }: { labels: Labels }) {
  const [state, formAction, isPending] = useActionState(sendContact, initialState);
  const [progress, setProgress] = useState(0);

  // Mientras se envía, la barra avanza hasta 90% (el último 10% llega con la respuesta)
  useEffect(() => {
    if (!isPending) return;
    const id = setInterval(() => {
      setProgress((p) => Math.min(90, p + Math.random() * 8 + 2));
    }, 80);
    return () => clearInterval(id);
  }, [isPending]);

  const sent = state.status === "success" && !isPending;
  const shown = sent ? 100 : progress;
  const blocks = Math.round(shown / 5);
  const bar = "█".repeat(blocks) + "░".repeat(20 - blocks);

  return (
    <form
      action={formAction}
      onSubmit={() => setProgress(0)}
      className="rounded-2xl border border-white/10 bg-sciox-graphite/60 font-mono text-sm backdrop-blur-xl"
    >
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <span className="h-3 w-3 rounded-full bg-white/15" />
        <span className="h-3 w-3 rounded-full bg-white/15" />
        <span className="h-3 w-3 rounded-full bg-sciox-green/70" />
        <span className="ml-3 text-xs text-white/40">{labels.window}</span>
      </div>

      <div className="space-y-6 p-6 md:p-8">
        <p>
          <span className="text-sciox-green">$</span> {labels.command}
        </p>

        <label className="flex flex-col gap-2 md:flex-row md:items-center">
          <span className="w-28 shrink-0 text-sciox-green">&gt; {labels.name}:</span>
          <input name="name" required placeholder={labels.namePlaceholder} className={inputClass} />
        </label>

        <label className="flex flex-col gap-2 md:flex-row md:items-center">
          <span className="w-28 shrink-0 text-sciox-green">&gt; {labels.email}:</span>
          <input name="email" type="email" required placeholder={labels.emailPlaceholder} className={inputClass} />
        </label>

        <div className="flex flex-col gap-2 md:flex-row md:items-center">
          <span className="w-28 shrink-0 text-sciox-green">&gt; {labels.service}:</span>
          <div className="flex flex-wrap gap-2">
            {labels.services.map((s, i) => (
              <label
                key={s.value}
                className="cursor-pointer rounded-md border border-white/15 px-3 py-1 text-white/50 transition hover:text-white has-checked:border-sciox-green has-checked:bg-sciox-green/15 has-checked:text-sciox-green"
              >
                <input type="radio" name="service" value={s.value} defaultChecked={i === 0} className="sr-only" />
                [{s.label}]
              </label>
            ))}
          </div>
        </div>

        <label className="flex flex-col gap-2 md:flex-row md:items-start">
          <span className="w-28 shrink-0 text-sciox-green">&gt; {labels.idea}:</span>
          <textarea name="idea" required rows={3} placeholder={labels.ideaPlaceholder} className={`${inputClass} resize-none`} />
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
        {state.status === "error" && !isPending && (
          <p className="text-red-400">✗ {labels.error}</p>
        )}
      </div>
    </form>
  );
}