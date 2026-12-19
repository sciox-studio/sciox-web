import { getTranslations } from "next-intl/server";
import ContactTerminal from "./ContactTerminal";

const SERVICES = ["web", "app", "software", "whatsapp", "data", "game"] as const;

export default async function Contact() {
  const t = await getTranslations("Contact");

  return (
    <section id="contact" className="mx-auto max-w-4xl px-6 py-20 md:py-32">
      <p className="mb-4 text-sm tracking-[0.3em] text-sciox-green">
        {t("eyebrow")}
      </p>
      <h2 className="text-balance font-display text-3xl md:text-5xl">
        {t("title")}
      </h2>
      <p className="mt-6 text-lg text-white/60">{t("subtitle")}</p>

      <div className="mt-12">
        <ContactTerminal
          labels={{
            window: t("window"),
            command: t("command"),
            name: t("name"),
            email: t("email"),
            service: t("service"),
            idea: t("idea"),
            namePlaceholder: t("namePlaceholder"),
            emailPlaceholder: t("emailPlaceholder"),
            ideaPlaceholder: t("ideaPlaceholder"),
            services: SERVICES.map((key) => ({
              value: key,
              label: t(`services.${key}`),
            })),
            submit: t("submit"),
            sending: t("sending"),
            success: t("success"),
            error: t("error"),
            failed: t("failed"),
          }}
        />
      </div>
    </section>
  );
}