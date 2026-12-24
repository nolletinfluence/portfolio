<a href="https://nollet.dev"><img src="src/shared/seo/assets/og-en.png" alt="Portrait of Azim Borkoev, full-stack developer" width="100%"></a>

<p align="center">
  <a href="https://nollet.dev"><b>nollet.dev</b></a> ·
  <a href="https://nollet.dev/en/">English</a> ·
  <a href="https://github.com/nolletinfluence">GitHub</a>
</p>

Personal site of Azim Borkoev, a software engineer who takes products from idea to the last deploy: architecture, Go backends, web and mobile apps, servers. It is a static Astro site in TypeScript, organised with [Feature-Sliced Design](https://feature-sliced.design), and draws its home page in raw WebGL 2 with no runtime dependencies.

## Stack

| Area         | Choice                                                |
| ------------ | ----------------------------------------------------- |
| Framework    | [Astro 7](https://astro.build), static output         |
| Language     | TypeScript, `strictest` preset                        |
| Architecture | Feature-Sliced Design                                 |
| Styling      | Plain CSS with design tokens, scoped component styles |
| Motion       | WebGL 2 with GLSL shaders, IntersectionObserver, SVG  |
| Quality      | `astro check`, Prettier                               |
| Hosting      | Vercel                                                |

## Architecture

```
src/
├── app/        layout, global styles and motion system, client entry
├── pages/      Astro routes only: /, /en/, /details/, /en/details/, 404, robots.txt, sitemap.xml
├── views/      page compositions (FSD pages layer): home, details, not-found
├── widgets/    showcase, works, systems-map, experience, stack, contact, site-header, site-footer
├── entities/   project, job, skill, system-node
└── shared/     config, i18n, seo, lib (motion helpers), ui kit
```

Each layer imports only from the layers below it, and each slice exposes a public API through its `index.ts`. Browser-only code lives in each slice's `model/` and is started from the component's `<script>`, so client bundles never pull in `.astro` components.

On the details page, scroll-driven effects (header progress, the experience rail) share one passive scroll listener and one animation frame (`onScrollFrame`), which reads layout for every effect before any of them writes, so there is no layout thrashing.

The FSD pages layer lives in `views/` because Astro reserves `src/pages/` for routing. Route files stay one line long and render a view.

Content is typed data in the entities (`Localized<T>` holds the `ru` and `en` copy side by side), so both locales are rendered at build time as real HTML. Search engines index each language separately through canonical and hreflang links.

## Home page

The home page is one sticky stage driven by scroll (`widgets/showcase`). Every picture on it is cut into about ten thousand shards, instanced quads that each carry their own piece of the texture, so a settled picture is sharp and a moving one is a swarm.

- **Face.** The portrait sits in the dark and the pointer is the light. Normals are built in the browser from a simple head shape plus the brightness of the photo (`model/relief.ts`), and the fragment shader relights the photo with them.
- **Flights.** On the way to each product the shards assemble its figure: a coin, a paper plane, a planet with a ring, a head in headphones, a car, a ticket. `model/figures.ts` draws a figure on a 2D canvas and gives every shard a place and a colour in it, passed to the vertex shader as two small textures. The stack arrives through a galaxy, the contact scene through a burst. The new background colour opens as a circle behind the shards. If scrolling stops halfway, the nearest scene assembles itself.
- **Products.** The desktop screen and the phone are two separate swarms at different depths. Phones show only the mobile screen, sized to the space left by the text.
- **Living phones.** A few seconds after a product settles its phone comes alive: the Mervey, BestDevs and Carpal sites scroll through a long capture of the real page, and P2PChat, Send and Younee get a notification drawn on a 2D canvas (`model/live.ts`). The fragment shader does the moving, so nothing is uploaded per frame. It stops with the rest of the stage when nobody touches the page.
- **Stack.** Technology names are plates drawn to a 2D canvas (`model/wall.ts`) and assembled from shards. A small rigid-body solver (`model/physics.ts`) makes them fall, collide and stack; every shard belongs to a plate and moves with it. Kafka drops first on its own, the mouse can pick plates up and throw them, a click or a tap scatters them, and tilting a phone tips the pile. Leaving the scene puts them back. The same list is in the HTML for search engines and screen readers.
- **Touch and mouse.** A tap or a click sends a shock wave through the shards. Holding the mouse pulls them into the pointer, and releasing it throws them back harder.
- **Fallbacks.** Reduced motion swaps scenes without flights. Without WebGL 2 or JavaScript, or when the browser drops the WebGL context, the page is a plain vertical list with images. A settled scene stops redrawing. `#works`, `#stack` and `#contact` open the matching scene.
- **Contact.** The last flight assembles the N mark from `model/mark.ts`, the same shape as the site icon.
- **Phone and screen.** On desktop the phone keeps a fixed distance in front of the big screen, so turning with the pointer never pushes the screen through it.
- **Tilt and keys.** On devices that report orientation without a prompt, tilting the phone moves the light. Arrow and page keys step one scene at a time.
- **Pace.** The stage lowers its resolution on slow devices, rests when nobody touches the page, and hints at the first flight with a few falling shards.

Copy lives in `model/scenes.ts`, product colours in `entities/project`, the shaders in `shaders/`.

## Motion on the details page

- **Phone rails.** On phones ≤820 px the smaller projects, experience and stack groups are horizontal swipe rails with scroll snap, so the page stays short.
- **Reveal.** Section headings, project cards and timeline entries fade in and rise 16 px as they come into view. Anything already above the viewport when the page opens at an anchor is shown at once.
- **Project mockups.** Each project sits on its own colour with the site and the phone in slight perspective; both turn towards the viewer on hover. English pages use English screens where the product has them.
- **Message through the system.** A visitor types a message and it travels across the map: app, gateway, chat-service, Kafka, storage and back to the other person, with one line of explanation per stop (`entities/system-node/model/route.ts`). It runs in the browser only; the last step offers to open Telegram with the same text.
- **Systems map.** Edges draw column by column, then packets run along them. Selecting or hovering a node lights its whole request path and dims the rest, with light pulses running along that path; Kafka shows a scrolling event log; the panel lists the node's neighbours as links and has previous/next controls; while untouched, the map tours the services on its own and pauses on hover or focus. On phones the map becomes a vertical list of layers (clients, edge, services, bus, storage) with a chip per node; tapping a chip lights its path and fills the same panel, so nothing has to be panned.
- **Expand cards.** Smaller project cards open their details, store links and stack in place; without JavaScript everything is shown.
- **Stack sheet.** Each tool has a line on what it is used for and the products it shipped in, derived from project tags.
- **Roll links.** Navigation, store and footer links roll their letters up on hover.
- **Page transition.** Moving between pages (RU ⇄ EN, the 404 page) uses native cross-document View Transitions: the old page drifts up and dims while the new one rises from the bottom; the fixed header stays put. Browsers without support, and reduced motion, get a normal page load.

With `prefers-reduced-motion` every effect resolves to its final frame. Without JavaScript, all content stays visible; if scripts never start, the page falls back to its static state after 4 s.

## Loading

Fonts come from the site itself (Astro fonts, downloaded from Google at build time) with metric-matched fallbacks. The stage reads the portrait from the image already on the page, so it is downloaded once; product screens load one by one, nearest first.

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
