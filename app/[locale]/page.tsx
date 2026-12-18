import { getTranslations } from "next-intl/server";
import GlassS from "@/components/GlassS";
import Process from "@/components/Process";
import Services from "@/components/Services";
import Projects from "@/components/Projects";
import About from "@/components/About";
import Contact from "@/components/Contact";

export default async function Home() {
  const t = await getTranslations("Hero");

  return (
    <main className="relative z-10">
      {/* HERO: la S vive SOLO aquí adentro */}
      <section className="relative flex h-svh items-end overflow-hidden md:h-screen md:items-center">
        <GlassS />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 pb-20 md:pb-0 md:pt-28">
          <div className="max-w-xl">
            <p className="mb-6 text-sm tracking-[0.3em] text-sciox-green">
              {t("eyebrow")}
            </p>
            <h1 className="font-display text-6xl">SCIOX</h1>
            <p className="mt-6 text-lg text-white/60">{t("subtitle")}</p>
            <a
              href="#contact"
              className="mt-10 inline-block rounded-full bg-sciox-green px-8 py-3 text-sciox-black transition hover:brightness-110"
            >
              {t("cta")}
            </a>
          </div>
        </div>
      </section>

      <Process />
      <Services />
      <Projects />
      <About />
      <Contact />
    </main>
  );
}