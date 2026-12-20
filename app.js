(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ACCENT = "#ffd23f";
  const TEXT = "#edebe6";

  const GLYPHS = {
    N: ["XX..XX", "XXX.XX", "XXXXXX", "XXXXXX", "XX.XXX", "XX..XX", "XX..XX", "XX..XX"],
    O: [".XXXX.", "XXXXXX", "XX..XX", "XX..XX", "XX..XX", "XX..XX", "XXXXXX", ".XXXX."],
    L: ["XX....", "XX....", "XX....", "XX....", "XX....", "XX....", "XXXXXX", "XXXXXX"],
    E: ["XXXXXX", "XXXXXX", "XX....", "XXXXX.", "XXXXX.", "XX....", "XXXXXX", "XXXXXX"],
    T: ["XXXXXX", "XXXXXX", "..XX..", "..XX..", "..XX..", "..XX..", "..XX..", "..XX.."],
  };

  function cells(word) {
    const out = [];
    let x = 0;
    for (const ch of word) {
      const g = GLYPHS[ch];
      g.forEach((row, r) => [...row].forEach((v, c) => v === "X" && out.push({ c: x + c, r })));
      x += g[0].length + 1;
    }
    return { cells: out, cols: x - 1, rows: 8 };
  }

  const WORD = cells("NOLLET");

  const mark = document.getElementById("mark");
  if (mark) {
    const s = 2;
    const w = WORD.cols * s + 2;
    const h = WORD.rows * s + 2;
    mark.setAttribute("viewBox", `0 0 ${w} ${h}`);
    mark.setAttribute("shape-rendering", "crispEdges");
    const rects = (dx, fill) =>
      `<g fill="${fill}">${WORD.cells.map((p) => `<rect x="${p.c * s + dx}" y="${p.r * s + dx}" width="${s + 0.2}" height="${s + 0.2}"/>`).join("")}</g>`;
    mark.innerHTML = rects(1, ACCENT) + rects(0, TEXT);
  }

  const box = document.getElementById("pixels");
  if (box) {
    const canvas = box.querySelector("canvas");
    const ctx = canvas.getContext("2d");
    const pts = WORD.cells.map((p) => ({ ...p, x: 0, y: 0, vx: 0, vy: 0, t0: 0 }));
    let cell = 0;
    let punch = reduce ? 1 : 0;
    let pointer = null;
    let raf = 0;
    let start = 0;
    let introDone = reduce;

    function layout() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const w = box.clientWidth;
      cell = w / (WORD.cols + 0.6);
      const h = cell * (WORD.rows + 0.6);
      box.style.height = `${h}px`;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts.forEach((p) => {
        p.hx = p.c * cell;
        p.hy = p.r * cell;
        if (introDone) {
          p.x = p.hx;
          p.y = p.hy;
        }
      });
      draw();
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const off = cell * 0.3 * punch;
      const sz = Math.ceil(cell) + 0.5;
      ctx.fillStyle = ACCENT;
      if (punch > 0) pts.forEach((p) => ctx.fillRect(p.hx + off, p.hy + off, sz, sz));
      ctx.fillStyle = TEXT;
      pts.forEach((p) => {
        if (p.a === 0) return;
        ctx.globalAlpha = p.a ?? 1;
        ctx.fillRect(p.x, p.y, sz, sz);
      });
      ctx.globalAlpha = 1;
    }

    function step(now) {
      if (!start) start = now;
      const t = now - start;
      let moving = false;
      const R = cell * 3.2;
      const k = 0.09;
      const damp = 0.8;
      for (const p of pts) {
        if (!introDone) {
          const local = t - p.t0;
          if (local < 0) {
            p.a = 0;
            moving = true;
            continue;
          }
          p.a = Math.min(1, local / 220);
        }
        if (pointer) {
          const dx = p.x + cell / 2 - pointer.x;
          const dy = p.y + cell / 2 - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < R && d > 0.01) {
            const f = (1 - d / R) * cell * 0.55;
            p.vx += (dx / d) * f;
            p.vy += (dy / d) * f;
          }
        }
        p.vx = (p.vx + (p.hx - p.x) * k) * damp;
        p.vy = (p.vy + (p.hy - p.y) * k) * damp;
        p.x += p.vx;
        p.y += p.vy;
        if (Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(p.hx - p.x) + Math.abs(p.hy - p.y) > 0.08) moving = true;
      }
      if (!introDone) {
        const last = Math.max(...pts.map((p) => p.t0)) + 700;
        if (t > last) {
          introDone = true;
          pts.forEach((p) => (p.a = 1));
        }
        moving = true;
      }
      if (introDone && punch < 1) {
        punch = Math.min(1, punch + 0.09);
        moving = true;
      }
      draw();
      raf = moving || pointer ? requestAnimationFrame(step) : 0;
    }

    function kick() {
      if (!raf) raf = requestAnimationFrame(step);
    }

    layout();
    if (!reduce) {
      pts.forEach((p) => {
        p.x = p.hx;
        p.y = p.hy - cell * (3 + Math.random() * 4);
        p.t0 = 120 + p.c * 26 + p.r * 10;
        p.a = 0;
      });
      kick();
      const move = (e) => {
        const r = canvas.getBoundingClientRect();
        pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
        kick();
      };
      box.addEventListener("pointermove", move);
      box.addEventListener("pointerdown", move);
      box.addEventListener("pointerleave", () => {
        pointer = null;
        kick();
      });
    }
    new ResizeObserver(layout).observe(box);
  }

  const nav = document.getElementById("nav");
  const onScroll = () => nav.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const NODES = [
    { id: "app", col: 0, y: 110, t: "Flutter", s: "iOS / Android" },
    { id: "web", col: 0, y: 272, t: "Next.js", s: "web / admin" },
    { id: "ext", col: 0, y: 434, t: "Extension", s: "Manifest V3" },
    { id: "gw", col: 1, y: 272, t: "API gateway", s: "gRPC / WS / REST" },
    { id: "chat", col: 2, y: 40, t: "chat-service", s: "outbox / Kafka" },
    { id: "calls", col: 2, y: 150, t: "calls", s: "WebRTC / TURN" },
    { id: "search", col: 2, y: 260, t: "search", s: "BGE-M3 / pgvector" },
    { id: "p2p", col: 2, y: 370, t: "p2p-trading", s: "escrow / disputes" },
    { id: "custody", col: 2, y: 480, t: "custody", s: "Vault signing" },
    { id: "kafka", col: 3, y: 40, h: 386, t: "Kafka", s: "events" },
    { id: "pg", col: 4, y: 40, t: "PostgreSQL", s: "pgx / pgvector" },
    { id: "scylla", col: 4, y: 150, t: "ScyllaDB", s: "messages" },
    { id: "redis", col: 4, y: 260, t: "Redis", s: "pub/sub / presence" },
    { id: "s3", col: 4, y: 370, t: "S3 / MinIO", s: "media" },
    { id: "chains", col: 4, y: 480, t: "Blockchains", s: "BTC / EVM / TRON / SOL" },
  ];
  const COLS = [
    { x: 16, w: 160 },
    { x: 226, w: 176 },
    { x: 452, w: 190 },
    { x: 692, w: 96 },
    { x: 838, w: 176 },
  ];
  const EDGES = [
    ["app", "gw"], ["web", "gw"], ["ext", "gw"],
    ["gw", "chat"], ["gw", "calls"], ["gw", "search"], ["gw", "p2p"], ["gw", "custody"],
    ["chat", "kafka"], ["calls", "kafka"], ["search", "kafka"], ["p2p", "kafka"],
    ["kafka", "pg"], ["kafka", "scylla"], ["kafka", "redis"], ["kafka", "s3"],
    ["custody", "chains"],
  ];
  const NH = 56;

  const INFO = {
    app: {
      ru: ["Клиент", "Мобильное приложение", "Flutter-клиент Send: чаты, профиль, авторизация, истории. Вход на запомненном устройстве без кода, редактор фото, приём файлов из других приложений."],
      en: ["Client", "Mobile app", "Send's Flutter client: chats, profile, auth, stories. Sign-in on a remembered device without a code, photo editor, share intake from other apps."],
      tags: ["Flutter", "Dart", "Bloc", "Drift", "LiveKit"],
    },
    web: {
      ru: ["Клиент", "Веб и админки", "Лендинги и операционные консоли: общий инбокс поддержки, модерация, дашборд загрузок из сторов, P2P-операции."],
      en: ["Client", "Web and admin", "Landing pages and ops consoles: shared support inbox, moderation, store download dashboard, P2P operations."],
      tags: ["Next.js", "React 19", "Tailwind", "TanStack Query"],
    },
    ext: {
      ru: ["Клиент", "Браузерный кошелёк", "Криптокошелёк в расширении Chrome: сид-фраза, отправка, обмен, деривация BTC-адресов, KYC. Перевёл на единый SDK и ускорил сборку в 6,5 раза."],
      en: ["Client", "Browser wallet", "Crypto wallet as a Chrome extension: seed phrase, send, swap, BTC address derivation, KYC. Moved it to a single SDK and made the build 6.5x faster."],
      tags: ["React", "Vite", "CRXJS", "Manifest V3"],
    },
    gw: {
      ru: ["Вход", "API gateway", "Единая точка входа: gRPC и grpc-gateway, WebSocket для realtime. Контракты пишутся сначала в proto и OpenAPI, trace-контекст W3C проходит через HTTP, gRPC, WebSocket и Kafka."],
      en: ["Edge", "API gateway", "Single entry point: gRPC with grpc-gateway, WebSocket for realtime. Contracts start in proto and OpenAPI, and W3C trace context flows through HTTP, gRPC, WebSocket and Kafka."],
      tags: ["gRPC", "grpc-gateway", "WebSocket", "OpenTelemetry"],
    },
    chat: {
      ru: ["Сервис", "chat-service", "Поднял ядро чатов с нуля на durable event-driven архитектуре: transactional outbox, lease/batch-обработка, row-level locking, ретраи с backoff, идемпотентность. Поверх: роли и модерация, каналы, приватность, медиа."],
      en: ["Service", "chat-service", "Built the chat core from scratch on a durable event-driven design: transactional outbox, lease/batch processing, row-level locking, retries with backoff, idempotency. On top: roles and moderation, channels, privacy, media."],
      tags: ["Go", "Outbox", "Kafka", "PostgreSQL"],
    },
    calls: {
      ru: ["Сервис", "Звонки 1:1", "Спроектировал с нуля: раздельные контуры API и сигналинга, WebRTC/TURN, машина из 7 состояний, рассылка на несколько устройств, переподключение, доставка между инстансами через Redis, E2E. Около 60 unit- и интеграционных тестов."],
      en: ["Service", "1:1 calls", "Designed from scratch: separate API and signaling paths, WebRTC/TURN, a 7-state machine, multi-device fanout, reconnect, cross-instance delivery over Redis, E2E. About 60 unit and integration tests."],
      tags: ["WebRTC", "TURN", "Redis", "State machine"],
    },
    search: {
      ru: ["Сервис", "Гибридный поиск", "Поднял embedding-service: эмбеддинги и переранжирование BGE-M3, pgvector плюс триграммы, асинхронная индексация, repair/backfill, ретраи и DLQ, метрики качества."],
      en: ["Service", "Hybrid search", "Built the embedding service: BGE-M3 embeddings and reranking, pgvector plus trigram search, async indexing, repair/backfill, retries and DLQ, quality metrics."],
      tags: ["BGE-M3", "pgvector", "pg_trgm", "DLQ"],
    },
    p2p: {
      ru: ["Сервис", "P2P-торговля", "Ордера и сделки, эскроу и расчёты, допуск мерчантов, зашифрованные платёжные реквизиты, споры и арбитраж, репутация. Денежные инварианты проверяются по принципу fail-closed."],
      en: ["Service", "P2P trading", "Orders and deals, escrow and settlement, merchant admission, encrypted payment details, disputes and arbitration, reputation. Money invariants are checked fail-closed."],
      tags: ["Escrow", "Idempotency", "Audit trail"],
    },
    custody: {
      ru: ["Сервис", "Мультичейн-кастоди", "Сканеры блокчейнов, подпись через Vault, выбор монет, проверка токенов, выплаты и повторная отправка, идемпотентность на уровне сделки, восстановление неоднозначных результатов. Спонсирование газа и аренда ресурсов TRON."],
      en: ["Service", "Multi-chain custody", "Chain scanners, Vault-backed signing, coin selection, token validation, payouts and rebroadcast, deal-scoped idempotency, recovery of ambiguous outcomes. Gas sponsorship and TRON resource rental."],
      tags: ["BTC", "EVM", "TRON", "Solana", "Vault"],
    },
    kafka: {
      ru: ["Шина", "Kafka", "События из outbox с гарантированной доставкой: упорядочивание, ретраи, DLQ и сценарии восстановления. Отсюда питаются realtime, уведомления, поиск и аналитика."],
      en: ["Bus", "Kafka", "Outbox events with guaranteed delivery: ordering, retries, DLQ and recovery paths. Realtime, notifications, search and analytics all feed from here."],
      tags: ["franz-go", "Outbox", "DLQ", "CDC"],
    },
    pg: {
      ru: ["Хранилище", "PostgreSQL", "Основная база сервисов: транзакции, блокировки строк, миграции, индексы, pgvector для поиска."],
      en: ["Storage", "PostgreSQL", "Primary store for services: transactions, row locks, migrations, indexes, pgvector for search."],
      tags: ["pgx", "Migrations", "pgvector"],
    },
    scylla: {
      ru: ["Хранилище", "ScyllaDB", "Хранилище для больших объёмов сообщений с предсказуемой задержкой."],
      en: ["Storage", "ScyllaDB", "Store for high-volume message data with predictable latency."],
      tags: ["ScyllaDB", "CQL"],
    },
    redis: {
      ru: ["Хранилище", "Redis", "Pub/sub между инстансами, присутствие онлайн, доставка событий звонков и realtime."],
      en: ["Storage", "Redis", "Cross-instance pub/sub, online presence, delivery for call and realtime events."],
      tags: ["Pub/sub", "Presence"],
    },
    s3: {
      ru: ["Хранилище", "S3 / MinIO", "Медиа и файлы: авторизованная отдача и стриминг с перемоткой."],
      en: ["Storage", "S3 / MinIO", "Media and files: authorized delivery and seekable streaming."],
      tags: ["MinIO", "Streaming"],
    },
    chains: {
      ru: ["Внешнее", "Блокчейны", "Bitcoin, сети EVM, TRON и Solana: депозиты, выплаты, газ и ресурсы."],
      en: ["External", "Blockchains", "Bitcoin, EVM networks, TRON and Solana: deposits, payouts, gas and resources."],
      tags: ["BTC", "EVM", "TRON", "Solana"],
    },
  };

  const COL_LABELS = { ru: ["клиенты", "вход", "сервисы", "шина", "хранилища"], en: ["clients", "edge", "services", "bus", "storage"] };

  let lang = "ru";
  let current = "chat";
  const mapEl = document.getElementById("map");

  function geom(n) {
    const c = COLS[n.col];
    return { x: c.x, y: n.y, w: c.w, h: n.h || NH };
  }

  function buildMap() {
    const NS = "http://www.w3.org/2000/svg";
    const byId = Object.fromEntries(NODES.map((n) => [n.id, n]));
    let edges = "";
    let packets = "";
    EDGES.forEach(([a, b], i) => {
      const A = geom(byId[a]);
      const B = geom(byId[b]);
      let y1 = A.y + A.h / 2;
      let y2 = B.y + B.h / 2;
      if (byId[b].h) y2 = y1;
      if (byId[a].h) y1 = y2;
      const x1 = A.x + A.w;
      const x2 = B.x;
      const mx = (x1 + x2) / 2;
      const d = `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`;
      edges += `<path class="edge" id="e${i}" data-a="${a}" data-b="${b}" d="${d}"/>`;
      if (!reduce) {
        const dur = (2.2 + ((i * 37) % 17) / 10).toFixed(1);
        const begin = ((i * 53) % 23) / 10;
        packets += `<circle class="pkt" r="3.5"><animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite"><mpath href="#e${i}"/></animateMotion></circle>`;
      }
    });
    const labels = COLS.map(
      (c, i) => `<text class="col-label" data-col="${i}" x="${c.x}" y="22">${COL_LABELS[lang][i]}</text>`,
    ).join("");
    const nodes = NODES.map((n) => {
      const g = geom(n);
      const ty = n.h ? g.y + 30 : g.y + 25;
      return `<g class="node" data-id="${n.id}" tabindex="0" role="button" aria-label="${n.t}">
        <rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="10"/>
        <text x="${g.x + 16}" y="${ty}">${n.t}</text>
        <text class="sub" x="${g.x + 16}" y="${ty + 18}">${n.s}</text></g>`;
    }).join("");
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 1030 552");
    svg.setAttribute("role", "group");
    svg.setAttribute("aria-label", "Architecture map");
    svg.innerHTML = labels + edges + packets + nodes;
    mapEl.replaceChildren(svg);
    svg.querySelectorAll(".node").forEach((el) => {
      el.addEventListener("click", () => select(el.dataset.id));
      el.addEventListener("keydown", (e) => {
        const i = NODES.findIndex((n) => n.id === el.dataset.id);
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          select(el.dataset.id);
        } else if (e.key === "ArrowDown" || e.key === "ArrowRight") {
          e.preventDefault();
          focusNode(NODES[(i + 1) % NODES.length].id);
        } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
          e.preventDefault();
          focusNode(NODES[(i - 1 + NODES.length) % NODES.length].id);
        }
      });
    });
    select(current);
  }

  function focusNode(id) {
    select(id);
    mapEl.querySelector(`.node[data-id="${id}"]`).focus();
  }

  function select(id) {
    current = id;
    mapEl.querySelectorAll(".node").forEach((el) => el.classList.toggle("on", el.dataset.id === id));
    mapEl.querySelectorAll(".edge").forEach((el) => el.classList.toggle("on", el.dataset.a === id || el.dataset.b === id));
    const info = INFO[id];
    const [k, h, p] = info[lang];
    document.getElementById("pk").textContent = k;
    document.getElementById("ph").textContent = h;
    document.getElementById("pp").textContent = p;
    document.getElementById("pt").innerHTML = info.tags.map((t) => `<span>${t}</span>`).join("");
  }

  if (mapEl) buildMap();

  const EN = {
    skip: "Skip to work",
    "nav.works": "Work",
    "nav.systems": "Systems",
    "nav.exp": "Experience",
    "nav.stack": "Stack",
    "nav.cta": "Get in touch",
    "hero.now": "Now at Mervey Ltd",
    "hero.loc": "Bishkek, open to relocation",
    "hero.title": "Go backends for systems that can't lose a message or a cent",
    "hero.lead": "Azim Borkoev, Software Engineer. I build messengers, calls, search and multi-chain payments from contract to production, and when it helps, I ship the web and mobile client myself.",
    "hero.cta1": "See the work",
    "hero.cta2": "Contact",
    "f.commits": "commits in 2026",
    "f.services": "Go services with my code",
    "f.repos": "repositories",
    "f.years": "years in production",
    "works.h": "Products running right now",
    "works.p": "Everything below is live. Commit counts come from git for 2026; roles list what I wrote myself.",
    "p2p.what": "A messenger and crypto wallet in one app: chats, calls, P2P exchange and a multi-chain wallet.",
    "p2p.1": "Built chat-service from scratch on a transactional outbox and Kafka: groups, reactions, read receipts, reports, media streaming",
    "p2p.2": "1:1 calls service from scratch: WebRTC/TURN, a 7-state machine, multi-device, end-to-end encryption",
    "p2p.3": "P2P deals and custody: escrow, disputes, BTC, EVM, TRON and Solana, Vault-backed signing",
    "p2p.4": "Hybrid search: BGE-M3 embeddings, pgvector, trigrams, async indexing",
    "p2p.5": "Partner program, ops admin and a browser-extension wallet with a 6.5x faster build",
    "p2p.meta": "1,126 commits / 19 repos",
    "send.what": "A messenger for private and group chats, channels, stories and meetings.",
    "send.1": "Go microservices: messages, groups and channels, realtime delivery, media, notifications, search",
    "send.2": "Flutter client: chats, profile, auth, stories and the UI kit",
    "send.3": "LiveKit meetings with recording, invite links and scheduling",
    "send.4": "Next.js admin: moderation, official accounts, support",
    "send.meta": "1,376 commits / 25 repos",
    "mervey.what": "Website and CMS for a technology studio.",
    "mervey.1": "Landing from a Figma design: interactive three.js planet, project carousel, bilingual blog",
    "mervey.2": "CMS on Go and Next.js: blog and media library, automatic RU/EN publishing, B2B leads with PDF briefs",
    "mervey.meta": "165 commits",
    "bd.what": "A platform for hands-on AI education.",
    "bd.1": "LearnHouse LMS integration: enrollment, signed callbacks, catalog and progress sync",
    "bd.2": "Student home, applicant CRM and a student work gallery",
    "bd.meta": "123 commits",
    "cp.what": "Car rental marketplace: daily and long-term rental, with a driver, mountain tours.",
    "cp.1": "Catalog, filters and booking on the front end, API on Fastify",
    "yn.what": "Tickets to concerts, theatre and sports in one app.",
    "yn.1": "The app's website in three languages: Russian, English and Kyrgyz",
    "sys.h": "Under the hood",
    "sys.p": "A simplified map of what I built in P2PChat and Send. Select a node to see the details.",
    "sys.hint": "Arrow keys move between nodes",
    "exp.h": "Experience",
    "exp.p": "I started on the front end, so I see the whole product: from the data model to the screen in someone's hand.",
    "j1.when": "Jan 2026 — now",
    "j1.role": "Backend for the P2PChat, Send and Mervey ecosystems: messaging, calls, media, search, notifications, P2P trading, settlement, moderation and internal platforms.",
    "j1.1": "Built chat-service from scratch as event-driven: outbox, lease/batch, row-level locking, retries, idempotency",
    "j1.2": "Contract-first proto/OpenAPI, W3C tracing across HTTP, gRPC, WebSocket and Kafka, OpenTelemetry and Prometheus",
    "j1.3": "Fixed 2 critical and 2 high security issues in the browser extension",
    "j2.when": "Jun 2025 — Jan 2026",
    "j2.role": "Shipped two Next.js web platforms and two React Native / Expo mobile products. Core Web Vitals, SEO, analytics, CI/CD and store releases.",
    "j3.when": "Feb 2025 — Jun 2025",
    "j3.role": "Multilingual corporate site for Gappo, a UAE brand, on React and Tailwind. MVP in under a month.",
    "j4.when": "Nov 2023 — Feb 2025",
    "j4.role": "Interfaces for a content platform, corporate sites and a fintech product for a bank on React, Next.js and TypeScript.",
    "stack.h": "Stack",
    "stack.p": "The first item in each row is what I write most.",
    "r.1": "Backend",
    "r.2": "Data",
    "r.3": "Clients",
    "r.4": "Operations",
    "c.h": "Got a hard system to build? Let's talk",
    "c.p": "Open to full-time and part-time roles, remote work and relocation. I reply within a day.",
    "c.cv": "Résumé",
  };

  const RU = {};
  document.querySelectorAll("[data-i18n]").forEach((el) => (RU[el.dataset.i18n] = el.textContent));
  const TITLES = {
    ru: document.title,
    en: "Azim Borkoev — Software Engineer (Go)",
  };

  function setLang(next) {
    lang = next;
    document.documentElement.lang = next;
    document.title = TITLES[next];
    const dict = next === "en" ? EN : RU;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const v = dict[el.dataset.i18n];
      if (v) el.textContent = v;
    });
    document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === next)));
    mapEl?.querySelectorAll(".col-label").forEach((t) => (t.textContent = COL_LABELS[next][t.dataset.col]));
    if (mapEl) select(current);
    window.vizLang?.(next);
    try {
      localStorage.setItem("lang", next);
    } catch {}
  }

  document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));
  let saved = null;
  try {
    saved = localStorage.getItem("lang");
  } catch {}
  const initial = saved || ((navigator.language || "ru").toLowerCase().startsWith("ru") ? "ru" : "en");
  if (initial !== "ru") setLang(initial);
})();
