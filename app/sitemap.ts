import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/blog";

const SITE = "https://www.sciox.studio";

// Mapa del sitio: la lista de páginas que le entregamos a Google.
// Next.js lo publica solo en sciox.studio/sitemap.xml
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPosts();

  return [
    // Inicio en los dos idiomas (Google sabe que son la misma página traducida)
    ...(["es", "en"] as const).map((locale) => ({
      url: `${SITE}/${locale}`,
      changeFrequency: "monthly" as const,
      priority: 1,
      alternates: { languages: { es: `${SITE}/es`, en: `${SITE}/en` } },
    })),
    // Páginas de proyectos, en los dos idiomas
    ...(["es", "en"] as const).map((locale) => ({
      url: `${SITE}/${locale}/proyectos/el-ultimo-juramento`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
      alternates: {
        languages: {
          es: `${SITE}/es/proyectos/el-ultimo-juramento`,
          en: `${SITE}/en/proyectos/el-ultimo-juramento`,
        },
      },
    })),
    { url: `${SITE}/es/blog`, changeFrequency: "weekly", priority: 0.7 },
    // Un enlace por cada artículo publicado (los borradores no salen)
    ...posts.map((post) => ({
      url: `${SITE}/es/blog/${post.slug}`,
      lastModified: new Date(`${post.date}T00:00:00Z`),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
