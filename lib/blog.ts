import fs from "node:fs/promises";
import path from "node:path";

// Lo que va arriba de cada artículo, en `export const metadata = { ... }`
export type PostMeta = {
  title: string;
  description: string; // 1 o 2 frases: sale en el listado, en Google y al compartir
  date: string; // "AAAA-MM-DD"
  tags?: string[];
  cover?: string; // imagen 16:9 en /public, ej. "/blog/mi-articulo/portada.jpg": sale en el listado y al compartir
  draft?: boolean; // true = borrador: solo se ve en tu computador (npm run dev)
};

export type Post = PostMeta & { slug: string; readingMinutes: number };

const DIR = path.join(process.cwd(), "content/blog");

// Lee todos los artículos, del más nuevo al más viejo.
// "use cache": se calcula al publicar y queda guardado (Next.js lo exige con cacheComponents)
export async function getPosts(): Promise<Post[]> {
  "use cache";
  const showDrafts = process.env.NODE_ENV !== "production";
  const files = (await fs.readdir(DIR)).filter((f) => f.endsWith(".mdx"));

  const posts = await Promise.all(
    files.map(async (file) => {
      const slug = file.replace(/\.mdx$/, ""); // el nombre del archivo es la URL
      const { metadata } = (await import(`@/content/blog/${slug}.mdx`)) as { metadata: PostMeta };

      // Tiempo de lectura: palabras del texto (sin la metadata) ÷ 200 palabras por minuto
      const raw = await fs.readFile(path.join(DIR, file), "utf8");
      const body = raw.replace(/^export const metadata[\s\S]*?\n\};?\s*$/m, "");
      const words = body.split(/\s+/).filter(Boolean).length;

      return { ...metadata, slug, readingMinutes: Math.max(1, Math.round(words / 200)) };
    })
  );

  return posts
    .filter((p) => showDrafts || !p.draft)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export async function getPost(slug: string) {
  return (await getPosts()).find((p) => p.slug === slug);
}

// "2026-12-19" → "19 de diciembre de 2026"
export function formatDate(date: string) {
  return new Intl.DateTimeFormat("es-CO", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}
