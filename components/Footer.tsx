import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { getPosts } from "@/lib/blog";
import NavAnchor from "./NavAnchor";

// El año se calcula al publicar y queda guardado en caché.
// (Con cacheComponents, Next.js no deja usar new Date() suelto: daría un valor distinto en cada visita)
async function currentYear() {
  "use cache";
  return new Date().getFullYear();
}

export default async function Footer() {
  const t = await getTranslations("Footer");
  const nav = await getTranslations("Nav");
  const year = await currentYear();
  const home = `/${await getLocale()}`;

  const links = [
    { href: "#services", label: nav("services") },
    { href: "#projects", label: nav("projects") },
    { href: "#about", label: nav("about") },
    { href: "#contact", label: nav("contact") },
  ];
  if ((await getPosts()).length > 0) links.splice(3, 0, { href: `${home}/blog`, label: nav("blog") });

  const social = [
    { href: "https://www.linkedin.com/company/sciox-software-studio", label: "LinkedIn" },
    { href: "https://github.com/sciox-studio", label: "GitHub" },
  ];

  return (
    <footer className="border-t border-white/10">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-[2fr_1fr_1fr] md:py-20">
        {/* MARCA */}
        <div>
          <NavAnchor href="#inicio" className="inline-block">
            <Image src="/logo-sciox.svg" alt="Sciox Software Studio" width={879} height={219} className="h-8 w-auto" />
          </NavAnchor>
          <p className="mt-6 max-w-sm text-white/50">{t("tagline")}</p>
          <NavAnchor
            href="#contact"
            className="mt-8 inline-block rounded-full border border-sciox-green/40 px-6 py-2.5 text-sm text-sciox-green transition hover:bg-sciox-green hover:text-sciox-black"
          >
            {t("cta")} →
          </NavAnchor>
        </div>

        {/* NAVEGACIÓN */}
        <nav>
          <p className="mb-4 font-mono text-xs tracking-[0.3em] text-sciox-green uppercase">{t("explore")}</p>
          <ul className="space-y-3 text-sm text-white/60">
            {links.map((l) => (
              <li key={l.href}>
                <NavAnchor href={l.href} className="transition hover:text-sciox-green">
                  {l.label}
                </NavAnchor>
              </li>
            ))}
          </ul>
        </nav>

        {/* REDES */}
        <div>
          <p className="mb-4 font-mono text-xs tracking-[0.3em] text-sciox-green uppercase">{t("follow")}</p>
          <ul className="space-y-3 text-sm text-white/60">
            {social.map((s) => (
              <li key={s.href}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="transition hover:text-sciox-green">
                  {s.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* LÍNEA FINAL: derechos + firma tipo terminal */}
      <div className="border-t border-white/5">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-6 py-6 font-mono text-xs text-white/40 md:flex-row md:justify-between">
          <p>
            © {year} Sciox Software Studio. {t("rights")}
          </p>
          <p>
            <span className="text-sciox-green">$</span> {t("madeIn")}
          </p>
        </div>
      </div>
    </footer>
  );
}
