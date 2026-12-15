"use client";

import { useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

export default function LanguageSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();

  return (
    <div className="flex rounded-full border border-white/15 p-1 text-xs">
      {routing.locales.map((l) => (
        <Link
          key={l}
          href={pathname}
          locale={l}
          className={`rounded-full px-3 py-1 uppercase transition ${
            l === locale
              ? "bg-white/10 text-sciox-green"
              : "text-white/50 hover:text-white"
          }`}
        >
          {l}
        </Link>
      ))}
    </div>
  );
}