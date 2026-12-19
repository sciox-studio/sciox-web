// Plantilla del correo de confirmación que le llega al cliente al llenar el formulario.
//
// ¿Por qué tablas y estilos "en línea"? Gmail, Outlook y Apple Mail ignoran casi todo el CSS
// moderno (flex, grid, clases). Las tablas con style="..." en cada etiqueta son lo único que
// se ve igual en todos lados.

type Locale = "es" | "en";

const SITE = "https://www.sciox.studio";
const LINKEDIN = "https://www.linkedin.com/company/sciox-software-studio";

// Convierte < > & " ' en texto inofensivo
function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const copy = {
  es: {
    subject: (name: string) => `Recibimos tu idea, ${name} 🚀`,
    preheader: "Te respondemos en menos de 48 horas.",
    hello: (name: string) => `Hola ${name},`,
    intro: "¡Gracias por escribirnos! Recibimos tu idea y ya la estamos revisando.",
    promise: 'Te respondemos en menos de <strong style="color:#39FF88">48 horas</strong> con los siguientes pasos.',
    service: "Servicio",
    services: { web: "Web", app: "App", software: "Software a la medida", whatsapp: "Automatización de WhatsApp", data: "Datos e inteligencia artificial", game: "Videojuego" } as Record<string, string>,
    status: "compilando tu idea…",
    meanwhile: "Mientras tanto, conoce más de lo que hacemos:",
    visit: "Visitar sciox.studio",
    reply: "¿Quieres contarnos algo más? Responde a este correo y le llega directo a nuestro equipo.",
    footer: "Recibiste este correo porque llenaste el formulario de sciox.studio.",
    madeIn: "Hecho con código en Medellín, Colombia.",
  },
  en: {
    subject: (name: string) => `We got your idea, ${name} 🚀`,
    preheader: "We'll get back to you within 48 hours.",
    hello: (name: string) => `Hi ${name},`,
    intro: "Thanks for reaching out! We received your idea and we're already looking at it.",
    promise: 'We\'ll get back to you within <strong style="color:#39FF88">48 hours</strong> with the next steps.',
    service: "Service",
    services: { web: "Web", app: "App", software: "Custom software", whatsapp: "WhatsApp automation", data: "Data & artificial intelligence", game: "Video game" } as Record<string, string>,
    status: "compiling your idea…",
    meanwhile: "In the meantime, learn more about what we do:",
    visit: "Visit sciox.studio",
    reply: "Want to add something? Just reply to this email and it goes straight to our team.",
    footer: "You received this email because you filled out the form at sciox.studio.",
    madeIn: "Made with code in Medellín, Colombia.",
  },
};

export function confirmationEmail({ name, service, locale }: { name: string; service: string; locale: Locale }) {
  const t = copy[locale];
  // Saludo más cercano: solo el primer nombre ("Juliet Vasquez" → "Juliet")
  const firstName = name.split(/\s+/)[0] || name;
  const safeName = escapeHtml(firstName);
  // Object.hasOwn: solo acepta los servicios de la lista (no "toString" ni cosas raras)
  const serviceText = (Object.hasOwn(t.services, service) ? t.services[service] : service) || "—";
  const serviceLabel = escapeHtml(serviceText);

  const html = `<!DOCTYPE html>
<html lang="${locale}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <title>${escapeHtml(t.subject(firstName))}</title>
</head>
<body style="margin:0; padding:0; background-color:#080808;">
  <!-- Preheader: el texto gris que se ve junto al asunto en la bandeja de entrada -->
  <div style="display:none; max-height:0; overflow:hidden; opacity:0;">${t.preheader}</div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#080808" style="background-color:#080808;">
    <tr>
      <td align="center" style="padding:40px 16px;">

        <!-- Tarjeta central de 560 px -->
        <table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="width:100%; max-width:560px;">

          <!-- LOGO -->
          <tr>
            <td style="padding:0 0 32px 0;">
              <a href="${SITE}"><img src="${SITE}/email/logo-sciox.png" width="180" height="45" alt="Sciox Software Studio" style="display:block; border:0; width:180px; height:45px;"></a>
            </td>
          </tr>

          <!-- CUERPO -->
          <tr>
            <td bgcolor="#1A1A1A" style="background-color:#1A1A1A; border:1px solid #2a2a2a; border-radius:16px; padding:36px 32px; font-family:Arial, Helvetica, sans-serif; color:#ffffff;">

              <p style="margin:0 0 8px 0; font-family:'Courier New', monospace; font-size:12px; letter-spacing:2px; color:#39FF88;">$ sciox init</p>
              <h1 style="margin:0 0 20px 0; font-size:24px; line-height:32px; font-weight:bold; color:#ffffff;">${t.hello(safeName)}</h1>

              <p style="margin:0 0 14px 0; font-size:16px; line-height:24px; color:#d4d4d4;">${t.intro}</p>
              <p style="margin:0 0 28px 0; font-size:16px; line-height:24px; color:#d4d4d4;">${t.promise}</p>

              <!-- Caja tipo terminal -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td bgcolor="#0A2E1F" style="background-color:#0A2E1F; border-radius:10px; padding:16px 20px; font-family:'Courier New', monospace; font-size:14px; line-height:22px;">
                    <span style="color:#39FF88;">&gt; ${t.service}:</span> <span style="color:#ffffff;">[${serviceLabel}]</span><br>
                    <span style="color:#39FF88;">&gt;</span> <span style="color:#a3a3a3;">${t.status}</span> <span style="color:#39FF88;">█</span>
                  </td>
                </tr>
              </table>

              <p style="margin:28px 0 16px 0; font-size:15px; line-height:22px; color:#a3a3a3;">${t.meanwhile}</p>

              <!-- Botón (hecho con tabla para que funcione también en Outlook) -->
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td bgcolor="#39FF88" style="background-color:#39FF88; border-radius:999px;">
                    <a href="${SITE}" style="display:inline-block; padding:12px 28px; font-family:Arial, Helvetica, sans-serif; font-size:15px; font-weight:bold; color:#080808; text-decoration:none;">${t.visit} →</a>
                  </td>
                </tr>
              </table>

              <p style="margin:28px 0 0 0; font-size:14px; line-height:21px; color:#a3a3a3;">${t.reply}</p>
            </td>
          </tr>

          <!-- PIE -->
          <tr>
            <td style="padding:28px 8px 0 8px; font-family:Arial, Helvetica, sans-serif; font-size:12px; line-height:18px; color:#737373;">
              <a href="${SITE}" style="color:#39FF88; text-decoration:none;">sciox.studio</a> ·
              <a href="${LINKEDIN}" style="color:#39FF88; text-decoration:none;">LinkedIn</a><br>
              ${t.footer}<br>
              <span style="font-family:'Courier New', monospace; color:#525252;">$ ${t.madeIn}</span>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  // Versión en texto plano: algunos lectores de correo y filtros de spam la prefieren
  const text = [
    t.hello(firstName),
    "",
    t.intro,
    t.promise.replace(/<[^>]+>/g, ""),
    "",
    `${t.service}: ${serviceText}`,
    "",
    `${t.visit}: ${SITE}`,
    t.reply,
    "",
    "— Sciox Software Studio",
  ].join("\n");

  return { subject: t.subject(firstName), html, text };
}
