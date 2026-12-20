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
├── widgets/    site-header, hero, stack-band, approach, works, screens-gallery,
│               systems-map, experience, stack, contact, site-footer
├── features/   switch-locale, copy-email
├── entities/   project, job, skill, system-node
└── shared/     config, i18n, seo, lib (motion helpers, pixel font), ui kit
```

Each layer imports only from the layers below it, and each slice exposes a public API through its `index.ts`. Browser-only code lives in each slice's `model/` and is started from the component's `<script>`, so client bundles never pull in `.astro` components.

Scroll-driven effects share one passive scroll listener and one animation frame (`onScrollFrame`), which reads layout for every effect before any of them writes, so there is no layout thrashing. Looping effects run on a `createTicker` loop that stops when they leave the screen, and visibility, hover/focus pausing and debounced resize come from the same small set of helpers in `shared/lib`.

The FSD pages layer lives in `views/` because Astro reserves `src/pages/` for routing. Route files stay one line long and render a view.

Content is typed data in the entities (`Localized<T>` holds the `ru` and `en` copy side by side), so both locales are rendered at build time as real HTML. Search engines index each language separately through canonical and hreflang links.

## Motion

- **Hero.** The NOLLET wordmark is assembled from pixels on a canvas and scatters away from the cursor.
- **Word roll.** The end of the hero headline rolls letter by letter between "last deploy", "last commit" and "last comma" while the hero is on screen.
- **Magnetic buttons.** Buttons lean toward the cursor as it approaches, with the label moving further than the body; only the nearest one reacts.
- **Copy burst.** Copying the email pops the button and throws a short burst of dots and rays from its outline.
- **Preloader.** On the first visit in a session the pixel NOLLET wordmark fills in column by column with a counter and an accent line, following real progress (fonts, eager images, the load event) but never faster than 1.2 s nor longer than 3.5 s; then the screen lifts away and the hero entrance, including the wordmark, starts. Later pages in the same session, reduced motion and no-JS skip it; if scripts never start, the page falls back to its static state after 4 s.
- **Page transition.** Moving between pages (RU ⇄ EN, the 404 page) uses native cross-document View Transitions: the old page drifts up, shrinks and dims while the new one rises from the bottom behind a widening rounded clip; the fixed header stays put and crossfades. Browsers without support, and reduced motion, get a normal page load.
- **Text reveal.** Under the stack band a large statement of how I work starts dim and lights up word by word as you scroll, with a soft edge between lit and unlit words. With reduced motion or without JS it is simply shown in full.
- **Image reveal.** Each project mockup opens with a yellow curtain that sweeps across and pulls away, uncovering the screens while the browser and phone settle from a slight zoom, the phone a beat later. With reduced motion the mockups simply appear.
- **Infinite gallery.** A band of desktop and phone screens from every product under Products drifts on its own and loops forever; drag it with a mouse or finger and it carries on with inertia. It pauses while hovered or focused. The cursor reads "Тянуть" / "Drag" over it. With reduced motion it only moves when dragged.
- **Horizontal timeline.** On screens at least 960 px wide and 680 px tall, Experience pins and scrolling moves the jobs sideways along a rail that fills with progress; jobs reveal as they slide in. Otherwise it stays a vertical timeline.
- **Sticky stack.** On screens 960 px and wider the three main projects become cards that pin under the header and stack: each next card slides over the previous one, which shrinks slightly and fades. Cards taller than the viewport pin by their bottom edge so nothing is cut off. Narrow screens keep the plain list.
- **Parallax.** The hero wordmark drifts up and fades as the page scrolls; in each project mockup the phone and the browser move at different speeds around the card centre, and the product fan drifts too. Off with reduced motion.
- **Cursor follower.** With a mouse, a ring trails the pointer; it grows with an accent outline over links and buttons, turns into an accent disc with a label over project shots ("Открыть" / "Visit") and fan cards (the product name), and steps aside over magnetic buttons. The native cursor stays. Off for touch and reduced motion.
- **Text scramble.** Mono labels decode from random glyphs of their own script (Latin, Cyrillic, digits) when they come into view: project roles, job dates, stack units and counts, map columns. The email and project roles decode again on hover, and the map panel decodes its label and counter on every switch. Screen readers get the plain text.
- **Marquee.** Two lanes of the stack run in opposite directions under the hero; scrolling speeds them up and scrolling back turns them around. A lane pauses while hovered and stops entirely when off screen.
- **Fan cards.** Phone screens of every product sit as a deck beside the Products heading, deal out into a fan when it comes into view, spread wider on hover and lift the card under the cursor.
- **Expand cards.** Smaller project cards open their details, store links and stack in place; without JavaScript everything is shown.
- **Odometer.** Hero figures roll digit by digit into place, like a mechanical counter.
- **Roll links.** Navigation, contact, store and footer links roll their letters up on hover.
- **Headings.** They rise word by word, and roles decode from mono glyphs.
- **Project mockups.** Real desktop and phone screens of each product, and the phone lifts on hover.
- **Systems map.** Edges draw column by column, then packets run along them. Selecting or hovering a node lights its whole request path and dims the rest, with light pulses running along that path; Kafka shows a scrolling event log; the panel lists the node's neighbours as links and has previous/next controls; while untouched, the map tours the services on its own.
- **Stack sheet.** Each tool has a line on what it is used for and the products it shipped in, derived from project tags.
- **Scroll.** The experience rail fills as you read, and the header bar tracks page progress.

With `prefers-reduced-motion` every effect resolves to its final frame. Anything that moves on its own pauses on hover or keyboard focus. Without JavaScript, all content stays visible.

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
