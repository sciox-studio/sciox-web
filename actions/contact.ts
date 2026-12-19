"use server";

// "invalid" = faltan datos o están mal · "failed" = los datos están bien pero el correo no salió
export type ContactValues = { name: string; email: string; service: string; idea: string };
export type ContactState = {
  status: "idle" | "success" | "invalid" | "failed";
  // Si algo falla, devolvemos lo que la persona escribió para que no tenga que repetirlo
  values?: ContactValues;
};

// Límites de largo: evitan que alguien mande textos gigantes
const MAX = { name: 120, email: 200, service: 40, idea: 5000 };

// Convierte < > & " ' en texto inofensivo, para que nadie pueda meter código en tu correo
function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const service = String(formData.get("service") ?? "").trim();
  const idea = String(formData.get("idea") ?? "").trim();
  const trap = String(formData.get("website") ?? ""); // campo invisible: solo lo llenan los robots
  const values = { name, email, service, idea };

  // Trampa para bots: fingimos que todo salió bien, pero no enviamos nada
  if (trap) return { status: "success" };

  // Validación en el servidor: nunca confíes solo en el navegador
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (
    !name ||
    !emailOk ||
    !idea ||
    name.length > MAX.name ||
    email.length > MAX.email ||
    service.length > MAX.service ||
    idea.length > MAX.idea
  ) {
    return { status: "invalid", values };
  }

  // La llave secreta vive en las variables de entorno (Vercel → Settings → Environment Variables).
  // Como esto corre en el servidor, NUNCA llega al navegador.
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO ?? "direccion@sciox.studio";
  const from = process.env.CONTACT_FROM ?? "Sciox Web <web@sciox.studio>";

  if (!apiKey) {
    // En tu Mac (npm run dev) sin llave: lo muestra en la terminal para poder probar el formulario
    if (process.env.NODE_ENV !== "production") {
      console.log("📩 Nuevo contacto (sin RESEND_API_KEY, no se envió):", { name, email, service, idea });
      return { status: "success" };
    }
    console.error("Falta RESEND_API_KEY en las variables de entorno");
    return { status: "failed", values };
  }

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 560px">
      <h2 style="color:#0A2E1F">📩 Nuevo proyecto desde sciox.studio</h2>
      <p><strong>Nombre:</strong> ${escapeHtml(name)}</p>
      <p><strong>Correo:</strong> ${escapeHtml(email)}</p>
      <p><strong>Servicio:</strong> ${escapeHtml(service || "—")}</p>
      <p><strong>Idea:</strong></p>
      <p style="white-space: pre-wrap; background:#f4f4f4; padding:12px; border-radius:8px">${escapeHtml(idea)}</p>
      <p style="color:#888; font-size:12px">Dale "Responder" para escribirle directamente a ${escapeHtml(name)}.</p>
    </div>`;

  try {
    // API de Resend: un POST con la llave en el encabezado Authorization
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email, // al darle "Responder", le escribes a la persona que llenó el formulario
        subject: `Nuevo proyecto: ${name} (${service || "sin servicio"})`,
        html,
        text: `Nombre: ${name}\nCorreo: ${email}\nServicio: ${service || "—"}\n\nIdea:\n${idea}`,
      }),
    });

    if (!res.ok) {
      // Se ve en Vercel → Logs: ayuda a saber qué falló (llave mala, dominio sin verificar...)
      console.error("Resend respondió con error:", res.status, await res.text());
      return { status: "failed", values };
    }
    return { status: "success" };
  } catch (err) {
    console.error("No se pudo conectar con Resend:", err);
    return { status: "failed", values };
  }
}
