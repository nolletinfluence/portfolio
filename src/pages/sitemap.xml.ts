import type { APIRoute } from "astro";
import face from "@shared/seo/assets/azim-borkoev.jpg";
import { SITE } from "@shared/config/site";
import { DEFAULT_LOCALE, LOCALES, localePath } from "@shared/i18n";

const PAGES = ["", "details"] as const;

const url = (path: string) => new URL(path, SITE.origin).href;

export const GET: APIRoute = () => {
  const entries = PAGES.flatMap((page) => {
    const alternates = [
      ...LOCALES.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${url(localePath(l, page))}"/>`),
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${url(localePath(DEFAULT_LOCALE, page))}"/>`,
    ].join("\n");
    return LOCALES.map(
      (l) =>
        `  <url>\n    <loc>${url(localePath(l, page))}</loc>\n    <lastmod>${SITE.modified}</lastmod>\n    <image:image><image:loc>${url(face.src)}</image:loc></image:image>\n${alternates}\n  </url>`,
    );
  }).join("\n");
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${entries}\n</urlset>\n`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
