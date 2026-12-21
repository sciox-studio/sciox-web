import type { MetadataRoute } from "next";

// robots.txt: le dice a Google que puede revisar toda la web y dónde está el mapa del sitio
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: "https://www.sciox.studio/sitemap.xml",
  };
}
