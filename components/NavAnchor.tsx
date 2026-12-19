"use client";

import { useLocale } from "next-intl";
import { usePathname } from "@/i18n/navigation";

// Enlace del menú que funciona desde cualquier página:
// - En el inicio: "#services" → Lenis baja suave hasta la sección, sin recargar.
// - En otra página (por ejemplo el blog): "/es#services" → va al inicio y abre esa sección.
// Los enlaces que no empiezan con "#" (como "/es/blog") quedan igual.
export default function NavAnchor({ href, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const locale = useLocale();
  const pathname = usePathname(); // sin el idioma: en el inicio es "/"
  const isHome = pathname === "/";
  const finalHref = href.startsWith("#") && !isHome ? `/${locale}${href}` : href;
  return <a href={finalHref} {...props} />;
}
