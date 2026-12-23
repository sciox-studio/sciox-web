import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import Footer from "@/components/Footer";
import { formatDate, getPost, getPosts } from "@/lib/blog";

type Props = { params: Promise<{ slug: string }> };

// Cada artículo ya se arma completo al publicar (generateStaticParams), así que
// no hace falta que Next.js valide navegación "instantánea" en esta ruta.
export const instant = false;

// Al publicar, Next.js arma una página por cada artículo.
// Con cacheComponents la lista no puede quedar vacía: si todavía no hay artículos
// publicados, devolvemos un marcador "_" que termina en la página 404.
export async function generateStaticParams() {
  const posts = await getPosts();
  if (posts.length === 0) return [{ slug: "_" }];
  return posts.map((p) => ({ slug: p.slug }));
}

// Título y descripción para Google, WhatsApp y LinkedIn
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return {
    title: `${post.title} · Sciox`,
    description: post.description,
    alternates: { canonical: `/es/blog/${slug}` },
    openGraph: {
      title: post.title,
      description: post.description,
      type: "article",
      publishedTime: post.date,
      siteName: "Sciox Software Studio",
      // La portada del artículo es la imagen al compartir (si no tiene, se usa la general del sitio)
      ...(post.cover && { images: [{ url: post.cover, width: 1600, height: 900, alt: post.title }] }),
    },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug); // también protege: solo carga archivos que existen
  if (!post) notFound();

  const t = await getTranslations("Blog");
  const locale = await getLocale();
  const { default: Content } = await import(`@/content/blog/${slug}.mdx`);

  return (
    <>
      <main className="mx-auto max-w-3xl px-6 pt-36 pb-24 md:pt-44 md:pb-32">
        <a
          href={`/${locale}/blog`}
          className="font-mono text-xs text-white/40 transition hover:text-sciox-green"
        >
          ← {t("back")}
        </a>

        <header className="mt-10 border-b border-white/10 pb-10">
          <p className="font-mono text-xs text-sciox-green">
            $ cat blog/{post.slug}.mdx
          </p>
          <h1 className="mt-5 text-balance font-display text-3xl leading-tight md:text-5xl">{post.title}</h1>
          <p className="mt-6 text-lg text-white/60">{post.description}</p>
          <p className="mt-6 font-mono text-xs text-white/40">
            {formatDate(post.date)} · {post.readingMinutes} {t("minutes")}
            {post.tags?.map((tag) => (
              <span key={tag} className="ml-3 text-sciox-green/70">#{tag}</span>
            ))}
          </p>
        </header>

        <article className="mt-4">
          <Content />
        </article>

        {/* Cierre: invita a escribirnos */}
        <aside className="mt-20 rounded-3xl border border-sciox-green/20 bg-sciox-deep/30 p-8 md:p-10">
          <p className="font-display text-xl md:text-2xl">{t("ctaTitle")}</p>
          <p className="mt-3 text-white/60">{t("ctaText")}</p>
          <a
            href={`/${locale}#contact`}
            className="mt-6 inline-block rounded-full bg-sciox-green px-6 py-2.5 text-sm text-sciox-black transition hover:brightness-110"
          >
            {t("ctaButton")} →
          </a>
        </aside>
      </main>
      <Footer />
    </>
  );
}
