import { getTranslations } from "next-intl/server";
import ProcessScenes from "./ProcessScenes";

type Step = { label: string; title: string; text: string };

export default async function Process() {
  const t = await getTranslations("Process");
  // t.raw devuelve el valor tal cual está en el JSON (aquí, una lista)
  const steps = t.raw("steps") as Step[];

  return <ProcessScenes steps={steps} />;
}
