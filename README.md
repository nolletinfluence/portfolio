<a href="https://nollet.dev"><img src="public/og-en.png" alt="NOLLET. Azim Borkoev, I take products from idea to the last deploy" width="100%"></a>

<p align="center">
  <a href="https://nollet.dev"><b>nollet.dev</b></a> ·
  <a href="https://nollet.dev/en/">English</a> ·
  <a href="https://github.com/nolletinfluence">GitHub</a>
</p>

Personal site of Azim Borkoev, a software engineer who takes products from idea to the last deploy: architecture, Go backends, web and mobile apps, servers. It is a static Astro site in TypeScript, organised with [Feature-Sliced Design](https://feature-sliced.design), and ships almost no JavaScript beyond its motion.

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
├── widgets/    site-header, hero, approach, works, systems-map, experience,
│               stack, contact, site-footer
├── features/   switch-locale, copy-email
├── entities/   project, job, skill, system-node
└── shared/     config, i18n, seo, lib (motion helpers, pixel font), ui kit
```

Each layer imports only from the layers below it, and each slice exposes a public API through its `index.ts`. Browser-only code lives in each slice's `model/` and is started from the component's `<script>`, so client bundles never pull in `.astro` components.

Scroll-driven effects (header progress, the experience rail) share one passive scroll listener and one animation frame (`onScrollFrame`), which reads layout for every effect before any of them writes, so there is no layout thrashing.

The FSD pages layer lives in `views/` because Astro reserves `src/pages/` for routing. Route files stay one line long and render a view.

Content is typed data in the entities (`Localized<T>` holds the `ru` and `en` copy side by side), so both locales are rendered at build time as real HTML. Search engines index each language separately through canonical and hreflang links.

## Motion

Motion is kept to a few moments that answer an action or explain something; the systems map is the one rich piece.

- **Hero.** A huge pixel NOLLET wordmark runs across the top, assembled from pixels on a canvas and scattering away from the cursor. Azim's cut-out portrait stands in front of it and breaks it. A canvas runs a scan over the portrait about every ten seconds: a yellow line sweeps down and reveals the black-and-white photo, then detection boxes open with labels and confidences — person, a yellow face box, eye, lips, then a few random segments over the hair and shirt. The person and face boxes and confidences come from Apple Vision run once on the photo (`hero-scene/analyze.swift`, stored in `scan-data.ts`). The right edge of the silhouette breaks into grey pixel blocks that drift off and move away from the cursor. The loop pauses off screen. Reduced motion gets one still frame with the boxes. Without JS the plain portrait shows. Phones stack the wordmark, the portrait, the copy and a 2×2 grid of figures. The headline rises word by word once, and the figures roll digit by digit into place like a mechanical counter.
- **Contact finale.** Behind "Get in touch" a looping Blender scene plays: a black keyboard at night under one lamp types `deploy`, presses its yellow Enter key, and a square status LED lights up. It sits to the right of the text and fades into the background from the left. It is a muted, silent video that starts from its poster frame and only plays while the section is on screen. Reduced motion and Save-Data keep the poster. Phones get a separate 4:5 render above the heading. The scene is built and rendered with `hero-scene/build.py`, `contact.py` and `encode.sh`.
- **Workbench.** On desktop a CSS 3D laptop opens on scroll and types real code from P2PChat, Send and Mervey, runs the tests, deploys and opens the finished product; the guest keyboard types into it. Portrait phones get a swipeable row of deploy cards instead: project and language, the same test and deploy commands appearing line by line, then the live product screen.
- **Phone rails.** On phones ≤820 px the projects, experience, stack groups and deploy cards are horizontal swipe rails with scroll snap, so the page stays short.
- **Reveal.** Section headings, project cards and timeline entries fade in and rise 16 px as they come into view. Anything already above the viewport when the page opens at an anchor is shown at once.
- **Project mockups.** Real desktop screens sit on a MacBook drawn in CSS (lid, notch, base), with the phone screen beside it; the phone lifts on hover.
- **Systems map.** Edges draw column by column, then packets run along them. Selecting or hovering a node lights its whole request path and dims the rest, with light pulses running along that path; Kafka shows a scrolling event log; the panel lists the node's neighbours as links and has previous/next controls; while untouched, the map tours the services on its own and pauses on hover or focus. On phones the map becomes a vertical list of layers (clients, edge, services, bus, storage) with a chip per node; tapping a chip lights its path and fills the same panel, so nothing has to be panned.
- **Expand cards.** Smaller project cards open their details, store links and stack in place; without JavaScript everything is shown.
- **Stack sheet.** Each tool has a line on what it is used for and the products it shipped in, derived from project tags.
- **Magnetic buttons.** Buttons lean toward the cursor as it approaches, with the label moving further than the body; only the nearest one reacts.
- **Roll links.** Navigation, contact, store and footer links roll their letters up on hover.
- **Copy burst.** Copying the email pops the button and throws a short burst of dots and rays from its outline.
- **Scroll progress.** The header bar tracks the whole page, and the navigation link of the section in view underlines itself as you read through it and is marked as current. The experience rail fills as you read. On phones the header hides while scrolling down.
- **Page transition.** Moving between pages (RU ⇄ EN, the 404 page) uses native cross-document View Transitions: the old page drifts up and dims while the new one rises from the bottom; the fixed header stays put. Browsers without support, and reduced motion, get a normal page load.

With `prefers-reduced-motion` every effect resolves to its final frame. Without JavaScript, all content stays visible; if scripts never start, the page falls back to its static state after 4 s.

## Development

Requires Node 22.23.4 or newer.

```bash
npm ci
npm run dev
```

| Script            | What it does                        |
| ----------------- | ----------------------------------- |
| `npm run dev`     | Dev server at http://localhost:4321 |
| `npm run build`   | Static build into `dist/`           |
| `npm run preview` | Serves the build                    |
| `npm run check`   | Type and template diagnostics       |
| `npm run format`  | Prettier over the repo              |

The project uses Astro's default layout: static assets live in `public/` and the build goes to `dist/`. Vercel detects Astro and deploys it with no extra hosting config.

## SEO

- Canonical, hreflang (`ru`, `en`, `x-default`), Open Graph and Twitter cards on every page.
- JSON-LD graph with `WebSite`, `ProfilePage` and `Person`.
- `sitemap.xml` with language alternates, `robots.txt` and a real 404.
- Icons for every platform and a web manifest.
