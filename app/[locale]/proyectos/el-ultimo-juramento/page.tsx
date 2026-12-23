import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import Footer from "@/components/Footer";
import ProjectHero from "@/components/project/ProjectHero";
import RiseCards from "@/components/project/RiseCards";
import PhoneShowcase from "@/components/project/PhoneShowcase";
import StoreBadges from "@/components/project/StoreBadges";
import CompilingSlot from "@/components/project/CompilingSlot";
import ShareButtons from "@/components/project/ShareButtons";

// Imágenes y video del juego (no se traducen)
const ART = "/projects/juramento/batalla.webp"; // portada de la página
const SHARE = "/projects/juramento/compartir.jpg"; // vista previa al compartir (JPG 1200 × 630: WhatsApp y LinkedIn lo leen bien)
const SHOWCASE_BG = "/projects/juramento/portada.webp"; // fondo desenfocado de "Así se ve" (otra escena, para no repetir)
const SCREENS = [
  "/projects/juramento/portada.webp",
  "/projects/juramento/ficha.webp",
]; // solo vistas reales; las nuevas se agregan aquí
const TRAILER: string | null = null; // 🎬 cuando esté listo: "/projects/juramento/trailer.mp4"
const TECH = ["React Native", "Expo", "TypeScript", "Supabase", "IA"];

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Juramento");
  const locale = await getLocale();
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: { canonical: `/${locale}/proyectos/el-ultimo-juramento` },
    openGraph: {
      title: t("metaTitle"),
      description: t("metaDescription"),
      images: [{ url: SHARE, width: 1200, height: 630, alt: t("shareAlt") }],
    },
    // X (Twitter) usa su propia etiqueta: sin esto saldría el logo de Sciox
    twitter: {
      card: "summary_large_image",
      title: t("metaTitle"),
      description: t("metaDescription"),
      images: [{ url: SHARE, alt: t("shareAlt") }],
    },
  };
}

// Encabezado de cada sección: etiqueta verde pequeña + título grande
function Heading({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: string;
  text?: string;
}) {
  return (
    <div className="mb-12 md:mb-16">
      <p className="mb-4 font-mono text-xs tracking-[0.3em] text-sciox-green md:text-sm">
        {eyebrow}
      </p>
      <h2 className="max-w-3xl text-balance font-display text-3xl md:text-5xl">
        {title}
      </h2>
      {text && <p className="mt-5 max-w-xl text-lg text-white/60">{text}</p>}
    </div>
  );
}

export default async function JuramentoPage() {
  const t = await getTranslations("Juramento");
  const locale = await getLocale();
  const cards = t.raw("cards") as {
    title: string;
    tech: string;
    text: string;
  }[];

  return (
    <>
      <main>
        <ProjectHero
          image={ART}
          imageAlt={t("heroAlt")}
          eyebrow={t("eyebrow")}
          title={t("title")}
          tagline={t("tagline")}
          scroll={t("scroll")}
        />

        {/* 1. Cómo lo construimos: tarjetas con íconos que se levantan en 3D */}
        <section className="mx-auto max-w-7xl px-6 py-24 md:py-36">
          <Heading
            eyebrow={t("buildEyebrow")}
            title={t("buildTitle")}
            text={t("buildText")}
          />
          <RiseCards cards={cards} />
          <ul className="mt-10 flex flex-wrap gap-2">
            {TECH.map((tech) => (
              <li
                key={tech}
                className="rounded-lg border border-white/10 px-3 py-1.5 font-mono text-xs text-white/60"
              >
                {tech}
              </li>
            ))}
          </ul>
        </section>

        {/* 2. Tráiler */}
        <section className="mx-auto max-w-7xl px-6 pb-24 md:pb-36">
          <Heading eyebrow={t("trailerEyebrow")} title={t("trailerTitle")} />
          <div className="relative aspect-video overflow-hidden rounded-3xl border border-white/10 bg-sciox-graphite/60">
            {TRAILER ? (
              <video
                src={TRAILER}
                poster={ART}
                controls
                playsInline
                preload="none"
                className="h-full w-full object-cover"
              />
            ) : (
              // Sin video todavía: se ve "compilando", nada que no hayamos hecho
              <CompilingSlot
                command="sciox render trailer --juego el-ultimo-juramento"
                label={t("trailerSoon")}
                compiling={t("compiling")}
              />
            )}
          </div>
        </section>

        {/* 3. Así se ve: celulares sobre el arte desenfocado */}
        <section className="mx-auto max-w-7xl px-6 pb-24 md:pb-36">
          <Heading
            eyebrow={t("screensEyebrow")}
            title={t("screensTitle")}
            text={t("screensText")}
          />
          <PhoneShowcase
            screens={SCREENS.map((src, i) => ({
              src,
              alt: (t.raw("screenAlts") as string[])[i] ?? "",
            }))}
            background={SHOWCASE_BG}
          />
        </section>

        {/* 4. Descarga: próximamente */}
        <section className="mx-auto max-w-7xl px-6 pb-24 text-center md:pb-32">
          <h2 className="text-balance font-display text-3xl md:text-5xl">
            {t("downloadTitle")}
          </h2>
          <div className="mt-10">
            <StoreBadges soon={t("soon")} />
          </div>
          <div className="mt-10">
            <ShareButtons
              url={`https://www.sciox.studio/${locale}/proyectos/el-ultimo-juramento`}
              text={t("shareText")}
              labels={{
                share: t("share"),
                copy: t("copyLink"),
                copied: t("copied"),
              }}
            />
          </div>
          <a
            href={`/${locale}#projects`}
            className="mt-14 inline-block font-mono text-sm text-white/50 transition hover:text-sciox-green"
          >
            ← {t("back")}
          </a>
        </section>
      </main>
      <Footer />
    </>
  );
}
