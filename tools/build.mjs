import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");
const write = (p, s) => {
  mkdirSync(dirname(join(root, p)), { recursive: true });
  writeFileSync(join(root, p), s);
};

const ORIGIN = "https://nollet.dev";
const MODIFIED = "2026-12-20";
const template = read("tools/page.html");
const EN = JSON.parse(read("tools/en.json"));

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const PAGES = {
  ru: {
    path: "/",
    file: "index.html",
    locale: "ru_RU",
    title: "Азим Боркоев — Go-разработчик, бэкенд для финтеха и realtime",
    description:
      "Азим Боркоев (nollet), бэкенд-разработчик на Go из Бишкека. Мессенджеры, звонки на WebRTC, поиск и мультичейн-платежи: P2PChat, Send, Mervey. Открыт к работе и проектам.",
    name: "Азим Боркоев",
    altName: "Azim Borkoev",
    first: "Азим",
    last: "Боркоев",
    job: "Бэкенд-разработчик (Go)",
    city: "Бишкек",
    ogAlt: "NOLLET. Азим Боркоев, бэкенд на Go для систем, где нельзя терять сообщения и деньги",
    labels: { "Разделы": "Разделы", "Язык": "Язык" },
  },
  en: {
    path: "/en/",
    file: "en/index.html",
    locale: "en_US",
    title: "Azim Borkoev — Go backend engineer for fintech and realtime",
    description:
      "Azim Borkoev (nollet), a Go backend engineer from Bishkek. Messengers, WebRTC calls, search and multi-chain payments: P2PChat, Send, Mervey. Open to roles and projects.",
    name: "Azim Borkoev",
    altName: "Азим Боркоев",
    first: "Azim",
    last: "Borkoev",
    job: "Backend engineer (Go)",
    city: "Bishkek",
    ogAlt: "NOLLET. Azim Borkoev, Go backends for systems that can't lose a message or a cent",
    labels: { "Разделы": "Sections", "Язык": "Language" },
  },
};

function jsonLd(lang, p) {
  const url = ORIGIN + p.path;
  const graph = [
    {
      "@type": "WebSite",
      "@id": `${ORIGIN}/#website`,
      url: `${ORIGIN}/`,
      name: "nollet",
      inLanguage: ["ru", "en"],
      publisher: { "@id": `${ORIGIN}/#person` },
    },
    {
      "@type": "ProfilePage",
      "@id": `${url}#profilepage`,
      url,
      name: p.title,
      description: p.description,
      inLanguage: lang,
      dateModified: MODIFIED,
      isPartOf: { "@id": `${ORIGIN}/#website` },
      primaryImageOfPage: { "@type": "ImageObject", url: `${ORIGIN}/og-${lang}.png`, width: 1200, height: 630 },
      mainEntity: { "@id": `${ORIGIN}/#person` },
    },
    {
      "@type": "Person",
      "@id": `${ORIGIN}/#person`,
      name: p.name,
      alternateName: [p.altName, "nollet"],
      givenName: p.first,
      familyName: p.last,
      jobTitle: p.job,
      description: p.description,
      url: `${ORIGIN}/`,
      image: `${ORIGIN}/icon-512.png`,
      sameAs: ["https://github.com/nolletinfluence"],
      worksFor: { "@type": "Organization", name: "Mervey Ltd", url: "https://mervey.io" },
      address: { "@type": "PostalAddress", addressLocality: p.city, addressCountry: "KG" },
      knowsLanguage: ["ru", "en"],
      knowsAbout: [
        "Go",
        "Distributed systems",
        "Event-driven architecture",
        "Transactional outbox",
        "Kafka",
        "PostgreSQL",
        "ScyllaDB",
        "Redis",
        "gRPC",
        "WebRTC",
        "pgvector",
        "Multi-chain custody",
        "Next.js",
        "Flutter",
      ],
    },
  ];
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}

function head(lang) {
  const p = PAGES[lang];
  const url = ORIGIN + p.path;
  const other = lang === "ru" ? "en" : "ru";
  const img = `${ORIGIN}/og-${lang}.png`;
  return [
    `<meta charset="utf-8">`,
    `<meta name="viewport" content="width=device-width, initial-scale=1">`,
    `<title>${esc(p.title)}</title>`,
    `<meta name="description" content="${esc(p.description)}">`,
    `<link rel="canonical" href="${url}">`,
    `<link rel="alternate" hreflang="ru" href="${ORIGIN}/">`,
    `<link rel="alternate" hreflang="en" href="${ORIGIN}/en/">`,
    `<link rel="alternate" hreflang="x-default" href="${ORIGIN}/">`,
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">`,
    `<meta name="author" content="${esc(p.name)}">`,
    `<meta name="theme-color" content="#000000">`,
    `<meta name="color-scheme" content="dark">`,
    `<meta property="og:type" content="profile">`,
    `<meta property="og:site_name" content="nollet">`,
    `<meta property="og:title" content="${esc(p.title)}">`,
    `<meta property="og:description" content="${esc(p.description)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:locale" content="${p.locale}">`,
    `<meta property="og:locale:alternate" content="${PAGES[other].locale}">`,
    `<meta property="og:image" content="${img}">`,
    `<meta property="og:image:type" content="image/png">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${esc(p.ogAlt)}">`,
    `<meta property="profile:first_name" content="${esc(p.first)}">`,
    `<meta property="profile:last_name" content="${esc(p.last)}">`,
    `<meta property="profile:username" content="nollet">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(p.title)}">`,
    `<meta name="twitter:description" content="${esc(p.description)}">`,
    `<meta name="twitter:image" content="${img}">`,
    `<meta name="twitter:image:alt" content="${esc(p.ogAlt)}">`,
    `<link rel="icon" href="/favicon.ico" sizes="32x32">`,
    `<link rel="icon" href="/favicon.svg" type="image/svg+xml">`,
    `<link rel="apple-touch-icon" href="/apple-touch-icon.png">`,
    `<link rel="manifest" href="/site.webmanifest">`,
    `<link rel="preconnect" href="https://fonts.googleapis.com">`,
    `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>`,
    `<link href="https://fonts.googleapis.com/css2?family=Golos+Text:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">`,
    `<link rel="stylesheet" href="/styles.css">`,
    `<script type="application/ld+json">${jsonLd(lang, p)}</script>`,
  ].join("\n");
}

function translate(html) {
  let hits = 0;
  const out = html.replace(/(data-i18n="([^"]+)"[^>]*>)([^<]*)(<)/g, (m, open, key, text, close) => {
    if (!(key in EN)) throw new Error(`missing EN key: ${key}`);
    hits++;
    return open + esc(EN[key]).replace(/&quot;/g, '"') + close;
  });
  const total = (html.match(/data-i18n="/g) || []).length;
  if (hits !== total) throw new Error(`translated ${hits} of ${total} strings`);
  return out;
}

function page(lang) {
  const p = PAGES[lang];
  let html = template.replace("@@HEAD@@", head(lang));
  for (const [ru, label] of Object.entries(p.labels)) html = html.replaceAll(`aria-label="${ru}"`, `aria-label="${label}"`);
  if (lang === "en") {
    html = translate(html)
      .replace('<html lang="ru">', '<html lang="en">')
      .replace('hreflang="ru" lang="ru" aria-current="page">RU', 'hreflang="ru" lang="ru">RU')
      .replace('hreflang="en" lang="en">EN', 'hreflang="en" lang="en" aria-current="page">EN');
  }
  write(p.file, html);
}

page("ru");
page("en");

const urls = Object.values(PAGES)
  .map(
    (p) => `  <url>
    <loc>${ORIGIN}${p.path}</loc>
    <lastmod>${MODIFIED}</lastmod>
    <xhtml:link rel="alternate" hreflang="ru" href="${ORIGIN}/"/>
    <xhtml:link rel="alternate" hreflang="en" href="${ORIGIN}/en/"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${ORIGIN}/"/>
  </url>`,
  )
  .join("\n");
write(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`,
);

write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`);
