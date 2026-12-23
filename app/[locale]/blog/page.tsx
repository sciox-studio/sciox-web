import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import Footer from "@/components/Footer";
import ScrollGlow from "@/components/ScrollGlow";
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
        <p className="mb-4 font-mono text-sm tracking-[0.3em] text-sciox-green">
          {t("eyebrow")}
        </p>
        <h1 className="font-display text-4xl md:text-6xl">{t("title")}</h1>
        <p className="mt-6 max-w-2xl text-lg text-white/60">
          {t("description")}
        </p>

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
          <ScrollGlow>
            <div className="mt-16 grid gap-6 md:grid-cols-2">
              {posts.map((post, i) => {
                const featured = i === 0; // el más nuevo va en grande
                return (
                  <a
                    key={post.slug}
                    data-glow
                    href={`/${locale}/blog/${post.slug}`}
                    className={`group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.02] transition duration-500 hover:border-sciox-green/50 hover:shadow-[0_0_60px_-15px_rgba(57,255,136,0.45)] data-[lit=true]:border-sciox-green/50 data-[lit=true]:shadow-[0_0_60px_-15px_rgba(57,255,136,0.45)] ${
                      featured ? "md:col-span-2" : ""
                    }`}
                  >
                    {/* Portada: se acerca un poco al pasar el mouse */}
                    <div
                      className={`relative aspect-[16/9] overflow-hidden bg-black`}
                    >
                      {post.cover ? (
                        <Image
                          src={post.cover}
                          alt=""
                          fill
                          sizes={
                            featured
                              ? "(min-width: 768px) 900px, 100vw"
                              : "(min-width: 768px) 440px, 100vw"
                          }
                          priority={featured}
                          className="object-cover transition duration-700 group-hover:scale-105 group-data-[lit=true]:scale-105"
                        />
                      ) : (
                        // Sin portada: un brillo verde para que la tarjeta no quede vacía
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_60%,rgba(57,255,136,0.25),transparent_60%)]" />
                      )}
                    </div>

                    <div
                      className={`flex flex-col p-6 md:p-8 ${featured ? "md:px-10 md:pb-10" : ""}`}
                    >
                      <p className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-xs text-white/40">
                        {featured && (
                          <span className="rounded-full bg-sciox-green px-2.5 py-1 font-semibold tracking-wider text-black uppercase">
                            {t("new")}
                          </span>
                        )}
                        <span>
                          {formatDate(post.date)} · {post.readingMinutes}{" "}
                          {t("minutes")}
                        </span>
                        {post.draft && (
                          <span className="text-amber-400">[{t("draft")}]</span>
                        )}
                      </p>
                      <h2
                        className={`mt-4 text-balance font-display transition group-hover:text-sciox-green group-data-[lit=true]:text-sciox-green ${
                          featured ? "text-2xl md:text-4xl" : "text-xl"
                        }`}
                      >
                        {post.title}
                      </h2>
                      <p className="mt-3 text-white/60">{post.description}</p>
                      {post.tags && post.tags.length > 0 && (
                        <p className="mt-4 flex flex-wrap gap-2 font-mono text-xs text-sciox-green/70">
                          {post.tags.map((tag) => (
                            <span key={tag}>#{tag}</span>
                          ))}
                        </p>
                      )}
                      <span className="mt-6 inline-block font-mono text-xs text-sciox-green opacity-60 transition group-hover:translate-x-1 group-hover:opacity-100 group-data-[lit=true]:translate-x-1 group-data-[lit=true]:opacity-100">
                        {t("read")} →
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>
          </ScrollGlow>
        )}
      </main>
      <Footer />
    </>
  );
}
