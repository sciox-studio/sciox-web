"use server";

export type ContactState = { status: "idle" | "success" | "error" };

export async function sendContact(
  _prev: ContactState,
  formData: FormData
): Promise<ContactState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const service = String(formData.get("service") ?? "");
  const idea = String(formData.get("idea") ?? "").trim();

  // Validación: nunca confíes solo en el navegador
  if (!name || !email.includes("@") || !idea) {
    return { status: "error" };
  }

  // TEMPORAL: simula el envío y lo muestra en la terminal de VS Code.
  // Después aquí va Resend para que llegue a tu correo.
  await new Promise((resolve) => setTimeout(resolve, 1500));
  console.log("📩 Nuevo contacto:", { name, email, service, idea });

  return { status: "success" };
}