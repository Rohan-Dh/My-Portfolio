import { education, profile, SITE_URL } from "../data/profile";

export const serializeJsonLd = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");
const escape = (value: string) => value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);

/** Used by Vite in development and production, so metadata follows the same profile as the page. */
export function renderMetadata() {
  const url = `${SITE_URL}/`;
  const title = `${profile.name} — ${profile.title}`;
  const image = `${SITE_URL}/og-image.png`;
  const imageAlt = `${profile.name}, ${profile.title} — Node.js, TypeScript, PostgreSQL, Redis, BullMQ`;
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person", "@id": `${url}#person`, name: profile.name, jobTitle: profile.title,
        worksFor: { "@type": "Organization", name: profile.company },
        address: { "@type": "PostalAddress", addressLocality: profile.location.split(",")[0], addressCountry: "NP" },
        email: `mailto:${profile.email}`, url, image: `${SITE_URL}/images/rohan-portrait-960.webp`,
        alumniOf: { "@type": "CollegeOrUniversity", name: education[0].place },
        sameAs: [profile.github, profile.linkedin],
        knowsAbout: ["Node.js", "Express", "TypeScript", "PostgreSQL", "Prisma", "Redis", "BullMQ", "Docker", "Linux", "REST APIs", "NestJS", "Django", "TypeORM", "MySQL/MariaDB", "Django REST Framework"],
      },
      { "@type": "WebSite", "@id": `${url}#website`, url, name: profile.name, publisher: { "@id": `${url}#person` } },
      { "@type": "ProfilePage", "@id": `${url}#profilepage`, url, name: title, mainEntity: { "@id": `${url}#person` } },
    ],
  };
  const meta = (key: string, value: string, property = false) => `<meta ${property ? "property" : "name"}="${key}" content="${escape(value)}" />`;
  return [
    `<title>${escape(`${title} (Node.js, TypeScript)`)}</title>`,
    meta("description", profile.metaDescription), meta("author", profile.name),
    `<link rel="canonical" href="${url}" />`,
    ...Object.entries({ type: "profile", url, site_name: profile.name, locale: "en_US", title, description: profile.socialDescription, image, "image:width": "1200", "image:height": "630", "image:alt": imageAlt }).map(([key, value]) => meta(`og:${key}`, value, true)),
    ...Object.entries({ card: "summary_large_image", title, description: profile.socialDescription, image, "image:alt": imageAlt }).map(([key, value]) => meta(`twitter:${key}`, value)),
    `<script type="application/ld+json">${serializeJsonLd(graph)}</script>`,
  ].join("\n    ");
}
