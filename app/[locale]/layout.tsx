import type { Metadata } from "next";
import { Michroma, Lexend } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import CursorGlow from "@/components/CursorGlow";
import SmoothScroll from "@/components/SmoothScroll";
import Navbar from "@/components/Navbar";
import MusicToggle from "@/components/MusicToggle";
import Preloader from "@/components/Preloader";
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
  return { title: t("title"), description: t("description") };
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
        {/* Antes de pintar: si ya vio el preloader en esta visita, lo esconde */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem("sciox-loaded")==="1")document.documentElement.setAttribute("data-sciox-loaded","")}catch(e){}`,
          }}
        />
        <NextIntlClientProvider>
          <Preloader />
          <SmoothScroll>
            <CursorGlow />
            <Navbar />
            {children}
            <MusicToggle />
          </SmoothScroll>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}