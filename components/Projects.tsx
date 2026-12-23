import { getLocale, getTranslations } from "next-intl/server";
import ProjectsTerminal from "./ProjectsTerminal";

const PROJECTS = ["juramento", "parche"] as const;

// Las imágenes no se traducen, por eso viven aquí y no en el JSON
const IMAGES: Record<(typeof PROJECTS)[number], string> = {
  juramento: "/projects/el-ultimo-juramento.webp",
  parche: "/projects/parche-coffee.webp",
};

// Proyectos con página propia (botón "Ver proyecto")
const PAGES: Partial<Record<(typeof PROJECTS)[number], string>> = {
  juramento: "proyectos/el-ultimo-juramento",
};

export default async function Projects() {
  const t = await getTranslations("Projects");
  const locale = await getLocale();

  const projects = PROJECTS.map((key) => ({
    slug: t(`items.${key}.slug`),
    name: t(`items.${key}.name`),
    type: t(`items.${key}.type`),
    status: t(`items.${key}.status`),
    description: t(`items.${key}.description`),
    image: IMAGES[key],
    href: PAGES[key] && `/${locale}/${PAGES[key]}`,
  }));

  return (
    <section id="projects" className="mx-auto max-w-7xl px-6 py-20 md:py-32">
      <p className="mb-4 text-sm tracking-[0.3em] text-sciox-green">
        {t("eyebrow")}
      </p>
      <h2 className="max-w-3xl text-balance font-display text-3xl md:text-5xl">
        {t("title")}
      </h2>

      <div className="mt-16">
        <ProjectsTerminal
          projects={projects}
          labels={{
            compiling: t("compiling"),
            success: t("success"),
            waiting: t("waiting"),
            viewProject: t("viewProject"),
          }}
        />
      </div>
    </section>
  );
}
