import { SITE } from "../config/site";
import { pick, type Locale } from "../i18n";
import { PERSON } from "./person";

interface PageMeta {
  locale: Locale;
  url: string;
  title: string;
  description: string;
  image: string;
}

export function profileJsonLd({ locale, url, title, description, image }: PageMeta): string {
  const other: Locale = locale === "ru" ? "en" : "ru";
  const graph = [
    {
      "@type": "WebSite",
      "@id": `${SITE.origin}/#website`,
      url: `${SITE.origin}/`,
      name: SITE.handle,
      inLanguage: ["ru", "en"],
      publisher: { "@id": `${SITE.origin}/#person` },
    },
    {
      "@type": "ProfilePage",
      "@id": `${url}#profilepage`,
      url,
      name: title,
      description,
      inLanguage: locale,
      dateModified: SITE.modified,
      isPartOf: { "@id": `${SITE.origin}/#website` },
      primaryImageOfPage: { "@type": "ImageObject", url: image, width: 1200, height: 630 },
      mainEntity: { "@id": `${SITE.origin}/#person` },
    },
    {
      "@type": "Person",
      "@id": `${SITE.origin}/#person`,
      name: pick(PERSON.name, locale),
      alternateName: [pick(PERSON.name, other), SITE.handle],
      givenName: pick(PERSON.givenName, locale),
      familyName: pick(PERSON.familyName, locale),
      jobTitle: pick(PERSON.jobTitle, locale),
      description,
      url: `${SITE.origin}/`,
      image: `${SITE.origin}/icon-512.png`,
      sameAs: [SITE.github.url, SITE.linkedin.url, SITE.telegram.url],
      worksFor: { "@type": "Organization", name: PERSON.employer.name, url: PERSON.employer.url },
      address: { "@type": "PostalAddress", addressLocality: pick(PERSON.city, locale), addressCountry: PERSON.country },
      knowsLanguage: ["ru", "en"],
      knowsAbout: PERSON.knowsAbout,
    },
  ];
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}
