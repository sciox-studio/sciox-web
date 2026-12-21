import type { Metadata } from "next";
import { Suspense } from "react";
import { Analytics } from "@vercel/analytics/next";
import { Michroma, Lexend } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import CursorGlow from "@/components/CursorGlow";
import SmoothScroll from "@/components/SmoothScroll";
import Navbar from "@/components/Navbar";
import MusicToggle from "@/components/MusicToggle";
import Preloader from "@/components/Preloader";
import OrganizationSchema from "@/components/OrganizationSchema";
import "../globals.css";

const michroma = Michroma({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-michroma",
});

const lexend = Lexend({
  subsets: ["latin"],
  variable: "--font-lexend",
});

// La metadata (título y descripción para Google) ahora sale del JSON según el idioma
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Meta");
  const locale = await getLocale();
  return {
    // El dominio oficial: Next.js lo usa para armar la dirección completa de la imagen al compartir
    metadataBase: new URL("https://www.sciox.studio"),
    title: t("title"),
    description: t("description"),
    // Le dice a Google cuál es la dirección oficial y que /es y /en son la misma página
    // en dos idiomas (así no las ve como contenido repetido). El blog pone la suya propia.
    alternates: {
      canonical: `/${locale}`,
      languages: { es: "/es", en: "/en", "x-default": "/es" },
    },
    // Open Graph: lo que leen WhatsApp, LinkedIn, Facebook... al compartir el link.
    // La imagen sale sola del archivo opengraph-image.jpg de esta carpeta.
    openGraph: {
      title: t("title"),
      description: t("description"),
      siteName: "Sciox Software Studio",
      type: "website",
    },
    twitter: { card: "summary_large_image" },
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();

  return (
    <html
      lang={locale}
      className={`${michroma.variable} ${lexend.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans antialiased" suppressHydrationWarning>
        {/* Antes de pintar: si ya vio el preloader en esta visita, o si no está en el inicio
            (por ejemplo en el blog), esconde la pantalla de carga */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem("sciox-loaded")==="1"||["/","/es","/es/","/en","/en/"].indexOf(location.pathname)<0)document.documentElement.setAttribute("data-sciox-loaded","")}catch(e){}`,
          }}
        />
        <OrganizationSchema />
        <NextIntlClientProvider>
          <Preloader />
          <SmoothScroll>
            <CursorGlow />
            <Navbar />
            {children}
            <MusicToggle />
          </SmoothScroll>
        </NextIntlClientProvider>
        {/* Vercel Analytics: cuenta visitas, de dónde vienen y desde qué dispositivo.
            No usa cookies y solo funciona en la web publicada (en localhost no cuenta nada).
            Suspense: lo pide cacheComponents porque Analytics lee la dirección de la página. */}
        <Suspense fallback={null}>
          <Analytics />
        </Suspense>
      </body>
    </html>
  );
}