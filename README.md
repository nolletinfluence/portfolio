<a href="https://nollet.dev"><img src="static/og-en.png" alt="NOLLET. Azim Borkoev, Go backends for systems that can't lose a message or a cent" width="100%"></a>

<p align="center">
  <a href="https://nollet.dev"><b>nollet.dev</b></a> ·
  <a href="https://nollet.dev/en/">English</a> ·
  <a href="https://github.com/nolletinfluence">GitHub</a>
</p>

Personal site of Azim Borkoev, a Go backend engineer who builds messengers, calls, search and multi-chain payments. It is a static Astro site in TypeScript, organised with [Feature-Sliced Design](https://feature-sliced.design), and ships almost no JavaScript beyond its motion.

## Stack

| Area         | Choice                                                        |
| ------------ | ------------------------------------------------------------- |
| Framework    | [Astro 7](https://astro.build), static output                 |
| Language     | TypeScript, `strictest` preset                                |
| Architecture | Feature-Sliced Design                                         |
| Styling      | Plain CSS with design tokens, scoped component styles         |
| Motion       | Vanilla TS: IntersectionObserver, Web Animations, canvas, SVG |
| Quality      | `astro check`, Prettier                                       |
| Hosting      | Vercel                                                        |

## Architecture

```
src/
├── app/        layout, global styles and motion system, client entry
├── pages/      Astro routes only: /, /en/, 404, robots.txt, sitemap.xml
├── views/      page compositions (FSD pages layer)
├── widgets/    site-header, hero, works, systems-map, experience, stack, contact, site-footer
├── features/   switch-locale, play-scene, copy-email
├── entities/   project, job, skill, system-node
└── shared/     config, i18n, seo, lib (motion helpers, pixel font), ui kit
```

Each layer imports only from the layers below it, and each slice exposes a public API through its `index.ts`. Slices with browser-only code add a `client.ts`, so client bundles never pull in `.astro` components.

The FSD pages layer lives in `views/` because Astro reserves `src/pages/` for routing. Route files stay one line long and render a view.

Content is typed data in the entities (`Localized<T>` holds the `ru` and `en` copy side by side), so both locales are rendered at build time as real HTML. Search engines index each language separately through canonical and hreflang links.

## Motion

- **Hero.** The NOLLET wordmark is assembled from pixels on a canvas and scatters away from the cursor.
- **Headings.** They rise word by word, and roles decode from mono glyphs.
- **Project scenes.** Each one plays once when it scrolls into view and again on hover.
- **Systems map.** Edges draw column by column, then packets run along them.
- **Scroll.** The experience rail fills as you read, and the header bar tracks page progress.

With `prefers-reduced-motion` every effect resolves to its final frame. Without JavaScript, all content stays visible.

## Development

Requires Node 22.23.4 or newer.

```bash
npm ci
npm run dev
```

| Script            | What it does                        |
| ----------------- | ----------------------------------- |
| `npm run dev`     | Dev server at http://localhost:4321 |
| `npm run build`   | Static build into `public/`         |
| `npm run preview` | Serves the build                    |
| `npm run check`   | Type and template diagnostics       |
| `npm run format`  | Prettier over the repo              |

The build goes to `public/`, and static assets live in `static/`. Vercel's default settings run `npm run build` and serve `public/`, so the project needs no hosting config.

## SEO

- Canonical, hreflang (`ru`, `en`, `x-default`), Open Graph and Twitter cards on every page.
- JSON-LD graph with `WebSite`, `ProfilePage` and `Person`.
- `sitemap.xml` with language alternates, `robots.txt` and a real 404.
- Icons for every platform and a web manifest.
