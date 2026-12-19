import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { getPosts } from "@/lib/blog";
import LanguageSwitcher from "./LanguageSwitcher";
import MobileMenu from "./MobileMenu";

export default async function Navbar() {
  const t = await getTranslations("Nav");
  const tm = await getTranslations("Menu");
  const locale = await getLocale();
  const home = `/${locale}`;

  // Con "/es#services" el menú funciona desde cualquier página (también desde el blog).
  // En el inicio, Lenis lo detecta y baja suave hasta la sección.
  const links = [
    { href: `${home}#services`, label: t("services") },
    { href: `${home}#projects`, label: t("projects") },
    { href: `${home}#about`, label: t("about") },
  ];

  // "Blog" solo aparece cuando hay al menos un artículo publicado
  const hasPosts = (await getPosts()).length > 0;
  if (hasPosts) links.push({ href: `${home}/blog`, label: t("blog") });

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/5 bg-sciox-black/60 backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-6 md:py-5">
        <a href={`${home}#inicio`} aria-label={tm("home")}>
          <Image
            src="/logo-sciox.svg"
            alt="Sciox Software Studio"
            width={879}
            height={219}
            className="h-7 w-auto md:h-9"
            priority
          />
        </a>

        <ul className="hidden gap-10 text-sm text-white/70 md:flex">
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="transition-colors hover:text-sciox-green">
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3 md:gap-4">
          <LanguageSwitcher />
          <a
            href={`${home}#contact`}
            className="hidden rounded-full bg-sciox-green px-5 py-2 text-sm text-sciox-black transition hover:brightness-110 md:inline-block"
          >
            {t("contact")}
          </a>
          <MobileMenu links={links} contactHref={`${home}#contact`} contactLabel={t("contact")} labels={{ open: tm("open"), close: tm("close") }} />
        </div>
      </nav>
    </header>
  );
}
