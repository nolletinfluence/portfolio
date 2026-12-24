import { SITE } from "../config/site";
import { localePath, pick, type Locale } from "../i18n";
import { PERSON } from "./person";

export interface WorkRef {
  readonly name: string;
  readonly url: string;
  readonly description: string;
  readonly keywords: readonly string[];
  readonly sameAs: readonly string[];
}

interface Picture {
  readonly src: string;
  readonly width: number;
  readonly height: number;
}

interface PageMeta {
  locale: Locale;
  url: string;
  title: string;
  description: string;
  image: Picture;
  portrait: Picture;
  works: readonly WorkRef[];
  crumb?: string | undefined;
}

export function profileJsonLd({ locale, url, title, description, image, portrait, works, crumb }: PageMeta): string {
  const other: Locale = locale === "ru" ? "en" : "ru";
  const person = { "@id": `${SITE.origin}/#person` };
  const home = new URL(localePath(locale), SITE.origin).href;
  const picture = ({ src, width, height }: Picture) => ({ "@type": "ImageObject", url: src, width, height });
  const graph = [
    {
      "@type": "WebSite",
      "@id": `${SITE.origin}/#website`,
      url: `${SITE.origin}/`,
      name: SITE.handle,
      inLanguage: ["ru", "en"],
      publisher: person,
    },
    {
      "@type": "ProfilePage",
      "@id": `${url}#profilepage`,
      url,
      name: title,
      description,
      inLanguage: locale,
      dateModified: `${SITE.modified}T00:00:00+06:00`,
      isPartOf: { "@id": `${SITE.origin}/#website` },
      primaryImageOfPage: picture(image),
      mainEntity: person,
    },
    {
      "@type": "Person",
      "@id": `${SITE.origin}/#person`,
      name: pick(PERSON.name, locale),
      alternateName: [pick(PERSON.name, other), SITE.handle],
      givenName: pick(PERSON.givenName, locale),
      familyName: pick(PERSON.familyName, locale),
      jobTitle: pick(PERSON.jobTitle, locale),
      description: pick(PERSON.bio, locale),
      url: `${SITE.origin}/`,
      image: picture(portrait),
      sameAs: [SITE.github.url, SITE.linkedin.url, SITE.telegram.url],
      worksFor: { "@type": "Organization", name: PERSON.employer.name, url: PERSON.employer.url },
      address: { "@type": "PostalAddress", addressLocality: pick(PERSON.city, locale), addressCountry: PERSON.country },
      knowsLanguage: ["ru", "en"],
      knowsAbout: PERSON.knowsAbout,
    },
    ...works.map((work) => ({
      "@type": "CreativeWork",
      name: work.name,
      url: work.url,
      description: work.description,
      ...(work.keywords.length > 0 && { keywords: work.keywords.join(", ") }),
      ...(work.sameAs.length > 0 && { sameAs: work.sameAs }),
      contributor: person,
    })),
    ...(crumb
      ? [
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: pick(PERSON.name, locale), item: home },
              { "@type": "ListItem", position: 2, name: crumb, item: url },
            ],
          },
        ]
      : []),
  ];
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}
