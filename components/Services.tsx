import { getTranslations } from "next-intl/server";
import GlowCard from "./GlowCard";

const SERVICES = ["software", "web", "mobile", "whatsapp", "data", "games"] as const;

export default async function Services() {
  const t = await getTranslations("Services");

  return (
    <section id="services" className="mx-auto max-w-7xl px-6 py-20 md:py-32">
      <p className="mb-4 text-sm tracking-[0.3em] text-sciox-green">
        {t("eyebrow")}
      </p>
      <h2 className="max-w-3xl text-balance font-display text-3xl md:text-5xl">
        {t("title")}
      </h2>

      <div className="mt-10 md:mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map((key, i) => (
          <GlowCard key={key}>
            <span className="text-xs tracking-[0.3em] text-white/40">
              [0{i + 1}]
            </span>
            <h3 className="mt-6 text-2xl">{t(`items.${key}.title`)}</h3>
            <p className="mt-3 text-white/60">{t(`items.${key}.description`)}</p>
          </GlowCard>
        ))}
      </div>
    </section>
  );
}