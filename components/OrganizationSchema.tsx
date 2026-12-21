// "Ficha" de la empresa para Google (datos estructurados JSON-LD).
// No se ve en la página: le explica a Google quién es Sciox, para que no la confunda
// con otras marcas parecidas y pueda mostrar el logo y los enlaces en los resultados.
const schema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Sciox Software Studio",
  alternateName: "Sciox",
  url: "https://www.sciox.studio",
  logo: "https://www.sciox.studio/icon.png",
  description:
    "Estudio de software en Medellín, Colombia: software a la medida, páginas web, apps móviles, automatización de WhatsApp, datos e inteligencia artificial y videojuegos.",
  slogan: "Code. Create. Play.",
  email: "direccion@sciox.studio",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Medellín",
    addressCountry: "CO",
  },
  sameAs: ["https://www.linkedin.com/company/sciox-software-studio", "https://github.com/sciox-studio"],
};

export default function OrganizationSchema() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
