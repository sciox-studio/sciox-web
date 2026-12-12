import { getTranslations, setRequestLocale } from "next-intl/server";

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Hero");

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6">
      <p className="text-sciox-green tracking-[0.3em] text-sm">
        {t("eyebrow")}
      </p>
      <h1 className="font-display text-6xl">SCIOX</h1>
      <p className="text-white/60">{t("subtitle")}</p>
      <button className="bg-sciox-green text-sciox-black px-8 py-3 rounded-full">
        {t("cta")}
      </button>
    </main>
  );
}