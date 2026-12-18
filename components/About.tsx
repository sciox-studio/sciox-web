import { getTranslations } from "next-intl/server";
import TeamCard from "./TeamCard";

export default async function About() {
  const t = await getTranslations("About");

  return (
    <section id="about" className="mx-auto max-w-7xl px-6 py-20 md:py-32">
      <p className="mb-4 text-sm tracking-[0.3em] text-sciox-green">
        {t("eyebrow")}
      </p>
      <h2 className="max-w-3xl text-balance font-display text-3xl md:text-5xl">
        {t("title")}
      </h2>
      <p className="mt-6 max-w-2xl text-lg text-white/60">{t("description")}</p>

      <div className="mt-10 md:mt-16 grid gap-6 md:grid-cols-2">
        <TeamCard
          variable="marianie"
          name="Marianie Vásquez"
          role={t("team.marianie.role")}
          stack={["React", "Next.js", "React Native", "Python"]}
          superpower={t("team.marianie.superpower")}
          photo="/team/marianie.jpg"
          linkedin="https://www.linkedin.com/in/marianie-v%C3%A1squez-749a91199/"
          linkedinLabel={t("linkedin", { name: "Marianie" })}
        />
        <TeamCard
          variable="felipe"
          name="Felipe"
          role={t("team.felipe.role")}
          stack={t.raw("team.felipe.stack") as string[]}
          superpower={t("team.felipe.superpower")}
          // photo="/team/felipe.jpg"         ← cuando tengas su foto
          // linkedin="https://linkedin.com/in/..." ← cuando tengas su link
        />
      </div>
    </section>
  );
}