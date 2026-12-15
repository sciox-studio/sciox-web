import { getTranslations } from "next-intl/server";

export default async function Home() {
  const t = await getTranslations("Hero");

  return (
    <main className="relative z-10">
      <section className="flex min-h-screen flex-col items-center justify-center gap-6">
        <p className="text-sm tracking-[0.3em] text-sciox-green">
          {t("eyebrow")}
        </p>
        <h1 className="font-display text-6xl">SCIOX</h1>
        <p className="text-white/60">{t("subtitle")}</p>
        <button className="rounded-full bg-sciox-green px-8 py-3 text-sciox-black">
          {t("cta")}
        </button>
      </section>

      {/* Temporales: para probar el scroll suave */}
      <section className="h-screen" />
      <section className="h-screen" />
    </main>
  );
}