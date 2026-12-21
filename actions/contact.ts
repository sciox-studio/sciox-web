"use server";

import { confirmationEmail } from "@/emails/confirmation";

// "invalid" = faltan datos o están mal · "failed" = los datos están bien pero el correo no salió
export type ContactValues = { name: string; email: string; service: string; idea: string };
export type ContactState = {
  status: "idle" | "success" | "invalid" | "failed";
  // Si algo falla, devolvemos lo que la persona escribió para que no tenga que repetirlo
  values?: ContactValues;
};

// Límites de largo: evitan que alguien mande textos gigantes
const MAX = { name: 120, email: 200, service: 40, idea: 5000 };

// Defensa contra robots: el navegador anota cuándo se abrió la página (campo "t").
// Una persona tarda más de 3 s en escribir nombre, correo e idea; un robot que manda
// los datos directo al servidor ni siquiera trae ese campo.
const MIN_FILL_MS = 3000;
const MAX_FILL_MS = 24 * 60 * 60 * 1000; // un día: más que eso es una página vieja o un truco

// Nombre de cada servicio para el correo que te llega a ti
const SERVICE_LABELS: Record<string, string> = {
  web: "Web",
  app: "App móvil",
  software: "Software a la medida",
  whatsapp: "Automatización de WhatsApp",
  data: "Datos e IA",
  game: "Videojuego",
};

// Convierte < > & " ' en texto inofensivo, para que nadie pueda meter código en tu correo
function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Envía UN correo con la API de Resend: un POST con la llave en el encabezado Authorization.
// Devuelve true si Resend lo aceptó.
async function sendEmail(apiKey: string, payload: Record<string, unknown>) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    // Se ve en Vercel → Logs: ayuda a saber qué falló (llave mala, dominio sin verificar...)
    console.error("Resend respondió con error:", res.status, await res.text());
  }
  return res.ok;
}

export async function sendContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const service = String(formData.get("service") ?? "").trim();
  const idea = String(formData.get("idea") ?? "").trim();
  const trap = String(formData.get("website") ?? ""); // campo invisible: solo lo llenan los robots
  const locale = formData.get("locale") === "en" ? "en" : "es"; // idioma de la web, para la confirmación
  const values = { name, email, service, idea };
  // Los mensajes de publicidad casi siempre traen enlaces. Igual te llegan, pero marcados,
  // y a esa persona no le mandamos la confirmación automática.
  const looksLikeSpam = /https?:\/\/|www\./i.test(idea);
  const serviceLabel = Object.hasOwn(SERVICE_LABELS, service) ? SERVICE_LABELS[service] : service;

  // Trampa para bots: fingimos que todo salió bien, pero no enviamos nada
  if (trap) return { status: "success" };

  // ¿Abrió la página de verdad? Sin "t" o demasiado rápido = robot.
  // También fingimos éxito, para que el robot no aprenda qué lo delató.
  const startedAt = Number(formData.get("t"));
  const elapsed = Date.now() - startedAt;
  if (!startedAt || elapsed < MIN_FILL_MS || elapsed > MAX_FILL_MS) {
    console.log("🤖 Formulario bloqueado (parece un robot):", { email, elapsed });
    return { status: "success" };
  }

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
      <p><strong>Servicio:</strong> ${escapeHtml(serviceLabel || "—")}</p>
      <p><strong>Idea:</strong></p>
      <p style="white-space: pre-wrap; background:#f4f4f4; padding:12px; border-radius:8px">${escapeHtml(idea)}</p>
      <p style="color:#888; font-size:12px">Dale "Responder" para escribirle directamente a ${escapeHtml(name)}.</p>
    </div>`;

  try {
    // 1. El correo para ti, con los datos del cliente
    const sent = await sendEmail(apiKey, {
      from,
      to: [to],
      reply_to: email, // al darle "Responder", le escribes a la persona que llenó el formulario
      subject: `${looksLikeSpam ? "[Posible spam] " : ""}Nuevo proyecto: ${name} (${serviceLabel || "sin servicio"})`,
      html,
      text: `Nombre: ${name}\nCorreo: ${email}\nServicio: ${serviceLabel || "—"}\n\nIdea:\n${idea}`,
    });
    if (!sent) return { status: "failed", values };

    // Si parece publicidad, no le respondemos automáticamente (cuidamos la reputación del dominio)
    if (looksLikeSpam) return { status: "success" };

    // 2. La confirmación automática para el cliente.
    // OJO: no incluye la idea que escribió. Cualquiera puede poner CUALQUIER correo en el formulario,
    // y si repitiéramos su texto, alguien podría usar sciox.studio para mandar spam a otras personas.
    // Si esta falla, no pasa nada grave: tu correo ya llegó, así que igual mostramos "recibido".
    const confirmation = confirmationEmail({ name, service, locale });
    await sendEmail(apiKey, {
      from,
      to: [email],
      reply_to: to, // si el cliente responde, te llega a ti
      subject: confirmation.subject,
      html: confirmation.html,
      text: confirmation.text,
    }).catch((err) => console.error("No se pudo enviar la confirmación:", err));

    return { status: "success" };
  } catch (err) {
    console.error("No se pudo conectar con Resend:", err);
    return { status: "failed", values };
  }
}
