import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import Footer from "@/components/Footer";
import { formatDate, getPosts } from "@/lib/blog";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Blog");
  return {
    title: `${t("title")} · Sciox Software Studio`,
    description: t("description"),
    alternates: { canonical: "/es/blog" }, // los artículos están en español
  };
}

export default async function BlogPage() {
  const t = await getTranslations("Blog");
  const locale = await getLocale();
  const posts = await getPosts();

  return (
    <>
      <main className="mx-auto max-w-4xl px-6 pt-36 pb-24 md:pt-44 md:pb-32">
        <p className="mb-4 font-mono text-sm tracking-[0.3em] text-sciox-green">{t("eyebrow")}</p>
        <h1 className="font-display text-4xl md:text-6xl">{t("title")}</h1>
        <p className="mt-6 max-w-2xl text-lg text-white/60">{t("description")}</p>

        {/* En /en avisamos que los artículos están en español */}
        {locale !== "es" && (
          <p className="mt-6 inline-block rounded-full border border-white/10 px-4 py-1.5 font-mono text-xs text-white/50">
            {t("spanishOnly")}
          </p>
        )}

        {posts.length === 0 ? (
          <p className="mt-20 font-mono text-sm text-white/40">
            <span className="text-sciox-green">$</span> {t("empty")}
            <span className="ml-1 inline-block h-4 w-2 animate-pulse bg-sciox-green align-middle" />
          </p>
        ) : (
          <ul className="mt-16 divide-y divide-white/10 border-y border-white/10">
            {posts.map((post) => (
              <li key={post.slug}>
                <a
                  href={`/${locale}/blog/${post.slug}`}
                  className="group block py-8 transition md:py-10"
                >
                  <p className="font-mono text-xs text-white/40">
                    {formatDate(post.date)} · {post.readingMinutes} {t("minutes")}
                    {post.draft && <span className="ml-3 text-amber-400">[{t("draft")}]</span>}
                  </p>
                  <h2 className="mt-3 text-balance font-display text-xl transition group-hover:text-sciox-green md:text-2xl">
                    {post.title}
                  </h2>
                  <p className="mt-3 max-w-2xl text-white/60">{post.description}</p>
                  <span className="mt-4 inline-block font-mono text-xs text-sciox-green opacity-60 transition group-hover:translate-x-1 group-hover:opacity-100">
                    {t("read")} →
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </main>
      <Footer />
    </>
  );
}
