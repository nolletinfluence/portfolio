import type { Localized } from "@shared/i18n";

export type NodeId =
  | "app"
  | "web"
  | "ext"
  | "gw"
  | "chat"
  | "calls"
  | "search"
  | "p2p"
  | "custody"
  | "kafka"
  | "pg"
  | "scylla"
  | "redis"
  | "s3"
  | "chains";

export interface SystemNode {
  readonly id: NodeId;
  readonly col: number;
  readonly y: number;
  readonly h?: number;
  readonly title: string;
  readonly sub: string;
  readonly info: Localized<readonly [kicker: string, heading: string, body: string]>;
  readonly tags: readonly string[];
}

export interface Column {
  readonly x: number;
  readonly w: number;
  readonly label: Localized;
}

export const VIEWBOX = { width: 1030, height: 552 } as const;
export const NODE_HEIGHT = 56;
export const DEFAULT_NODE: NodeId = "chat";

export const COLUMNS: readonly Column[] = [
  { x: 16, w: 160, label: { ru: "клиенты", en: "clients" } },
  { x: 226, w: 176, label: { ru: "вход", en: "edge" } },
  { x: 452, w: 190, label: { ru: "сервисы", en: "services" } },
  { x: 692, w: 96, label: { ru: "шина", en: "bus" } },
  { x: 838, w: 176, label: { ru: "хранилища", en: "storage" } },
];

export const EDGES: ReadonlyArray<readonly [NodeId, NodeId]> = [
  ["app", "gw"],
  ["web", "gw"],
  ["ext", "gw"],
  ["gw", "chat"],
  ["gw", "calls"],
  ["gw", "search"],
  ["gw", "p2p"],
  ["gw", "custody"],
  ["chat", "kafka"],
  ["calls", "kafka"],
  ["search", "kafka"],
  ["p2p", "kafka"],
  ["kafka", "pg"],
  ["kafka", "scylla"],
  ["kafka", "redis"],
  ["kafka", "s3"],
  ["custody", "chains"],
];

export const NODES: readonly SystemNode[] = [
  {
    id: "app",
    col: 0,
    y: 110,
    title: "Flutter",
    sub: "iOS / Android",
    info: {
      ru: [
        "Клиент",
        "Мобильное приложение",
        "Flutter-клиент Send: чаты, профиль, авторизация, истории. Вход на запомненном устройстве без кода, редактор фото, приём файлов из других приложений.",
      ],
      en: [
        "Client",
        "Mobile app",
        "Send's Flutter client: chats, profile, auth, stories. Sign-in on a remembered device without a code, photo editor, share intake from other apps.",
      ],
    },
    tags: ["Flutter", "Dart", "Bloc", "Drift", "LiveKit"],
  },
  {
    id: "web",
    col: 0,
    y: 272,
    title: "Next.js",
    sub: "web / admin",
    info: {
      ru: [
        "Клиент",
        "Веб и админки",
        "Лендинги и операционные консоли: общий инбокс поддержки, модерация, дашборд загрузок из сторов, P2P-операции.",
      ],
      en: [
        "Client",
        "Web and admin",
        "Landing pages and ops consoles: shared support inbox, moderation, store download dashboard, P2P operations.",
      ],
    },
    tags: ["Next.js", "React 19", "Tailwind", "TanStack Query"],
  },
  {
    id: "ext",
    col: 0,
    y: 434,
    title: "Extension",
    sub: "Manifest V3",
    info: {
      ru: [
        "Клиент",
        "Браузерный кошелёк",
        "Криптокошелёк в расширении Chrome: сид-фраза, отправка, обмен, деривация BTC-адресов, KYC. Перевёл на единый SDK и ускорил сборку в 6,5 раза.",
      ],
      en: [
        "Client",
        "Browser wallet",
        "Crypto wallet as a Chrome extension: seed phrase, send, swap, BTC address derivation, KYC. Moved it to a single SDK and made the build 6.5x faster.",
      ],
    },
    tags: ["React", "Vite", "CRXJS", "Manifest V3"],
  },
  {
    id: "gw",
    col: 1,
    y: 272,
    title: "API gateway",
    sub: "gRPC / WS / REST",
    info: {
      ru: [
        "Вход",
        "API gateway",
        "Единая точка входа: gRPC и grpc-gateway, WebSocket для realtime. Контракты пишутся сначала в proto и OpenAPI, trace-контекст W3C проходит через HTTP, gRPC, WebSocket и Kafka.",
      ],
      en: [
        "Edge",
        "API gateway",
        "Single entry point: gRPC with grpc-gateway, WebSocket for realtime. Contracts start in proto and OpenAPI, and W3C trace context flows through HTTP, gRPC, WebSocket and Kafka.",
      ],
    },
    tags: ["gRPC", "grpc-gateway", "WebSocket", "OpenTelemetry"],
  },
  {
    id: "chat",
    col: 2,
    y: 40,
    title: "chat-service",
    sub: "outbox / Kafka",
    info: {
      ru: [
        "Сервис",
        "chat-service",
        "Поднял ядро чатов с нуля на durable event-driven архитектуре: transactional outbox, lease/batch-обработка, row-level locking, ретраи с backoff, идемпотентность. Поверх: роли и модерация, каналы, приватность, медиа.",
      ],
      en: [
        "Service",
        "chat-service",
        "Built the chat core from scratch on a durable event-driven design: transactional outbox, lease/batch processing, row-level locking, retries with backoff, idempotency. On top: roles and moderation, channels, privacy, media.",
      ],
    },
    tags: ["Go", "Outbox", "Kafka", "PostgreSQL"],
  },
  {
    id: "calls",
    col: 2,
    y: 150,
    title: "calls",
    sub: "WebRTC / TURN",
    info: {
      ru: [
        "Сервис",
        "Звонки 1:1",
        "Спроектировал с нуля: раздельные контуры API и сигналинга, WebRTC/TURN, машина из 7 состояний, рассылка на несколько устройств, переподключение, доставка между инстансами через Redis, E2E. Около 60 unit- и интеграционных тестов.",
      ],
      en: [
        "Service",
        "1:1 calls",
        "Designed from scratch: separate API and signaling paths, WebRTC/TURN, a 7-state machine, multi-device fanout, reconnect, cross-instance delivery over Redis, E2E. About 60 unit and integration tests.",
      ],
    },
    tags: ["WebRTC", "TURN", "Redis", "State machine"],
  },
  {
    id: "search",
    col: 2,
    y: 260,
    title: "search",
    sub: "BGE-M3 / pgvector",
    info: {
      ru: [
        "Сервис",
        "Гибридный поиск",
        "Поднял embedding-service: эмбеддинги и переранжирование BGE-M3, pgvector плюс триграммы, асинхронная индексация, repair/backfill, ретраи и DLQ, метрики качества.",
      ],
      en: [
        "Service",
        "Hybrid search",
        "Built the embedding service: BGE-M3 embeddings and reranking, pgvector plus trigram search, async indexing, repair/backfill, retries and DLQ, quality metrics.",
      ],
    },
    tags: ["BGE-M3", "pgvector", "pg_trgm", "DLQ"],
  },
  {
    id: "p2p",
    col: 2,
    y: 370,
    title: "p2p-trading",
    sub: "escrow / disputes",
    info: {
      ru: [
        "Сервис",
        "P2P-торговля",
        "Ордера и сделки, эскроу и расчёты, допуск мерчантов, зашифрованные платёжные реквизиты, споры и арбитраж, репутация. Денежные инварианты проверяются по принципу fail-closed.",
      ],
      en: [
        "Service",
        "P2P trading",
        "Orders and deals, escrow and settlement, merchant admission, encrypted payment details, disputes and arbitration, reputation. Money invariants are checked fail-closed.",
      ],
    },
    tags: ["Escrow", "Idempotency", "Audit trail"],
  },
  {
    id: "custody",
    col: 2,
    y: 480,
    title: "custody",
    sub: "Vault signing",
    info: {
      ru: [
        "Сервис",
        "Мультичейн-кастоди",
        "Сканеры блокчейнов, подпись через Vault, выбор монет, проверка токенов, выплаты и повторная отправка, идемпотентность на уровне сделки, восстановление неоднозначных результатов. Спонсирование газа и аренда ресурсов TRON.",
      ],
      en: [
        "Service",
        "Multi-chain custody",
        "Chain scanners, Vault-backed signing, coin selection, token validation, payouts and rebroadcast, deal-scoped idempotency, recovery of ambiguous outcomes. Gas sponsorship and TRON resource rental.",
      ],
    },
    tags: ["BTC", "EVM", "TRON", "Solana", "Vault"],
  },
  {
    id: "kafka",
    col: 3,
    y: 40,
    h: 386,
    title: "Kafka",
    sub: "events",
    info: {
      ru: [
        "Шина",
        "Kafka",
        "События из outbox с гарантированной доставкой: упорядочивание, ретраи, DLQ и сценарии восстановления. Отсюда питаются realtime, уведомления, поиск и аналитика.",
      ],
      en: [
        "Bus",
        "Kafka",
        "Outbox events with guaranteed delivery: ordering, retries, DLQ and recovery paths. Realtime, notifications, search and analytics all feed from here.",
      ],
    },
    tags: ["franz-go", "Outbox", "DLQ", "CDC"],
  },
  {
    id: "pg",
    col: 4,
    y: 40,
    title: "PostgreSQL",
    sub: "pgx / pgvector",
    info: {
      ru: [
        "Хранилище",
        "PostgreSQL",
        "Основная база сервисов: транзакции, блокировки строк, миграции, индексы, pgvector для поиска.",
      ],
      en: [
        "Storage",
        "PostgreSQL",
        "Primary store for services: transactions, row locks, migrations, indexes, pgvector for search.",
      ],
    },
    tags: ["pgx", "Migrations", "pgvector"],
  },
  {
    id: "scylla",
    col: 4,
    y: 150,
    title: "ScyllaDB",
    sub: "messages",
    info: {
      ru: ["Хранилище", "ScyllaDB", "Хранилище для больших объёмов сообщений с предсказуемой задержкой."],
      en: ["Storage", "ScyllaDB", "Store for high-volume message data with predictable latency."],
    },
    tags: ["ScyllaDB", "CQL"],
  },
  {
    id: "redis",
    col: 4,
    y: 260,
    title: "Redis",
    sub: "pub/sub / presence",
    info: {
      ru: ["Хранилище", "Redis", "Pub/sub между инстансами, присутствие онлайн, доставка событий звонков и realtime."],
      en: ["Storage", "Redis", "Cross-instance pub/sub, online presence, delivery for call and realtime events."],
    },
    tags: ["Pub/sub", "Presence"],
  },
  {
    id: "s3",
    col: 4,
    y: 370,
    title: "S3 / MinIO",
    sub: "media",
    info: {
      ru: ["Хранилище", "S3 / MinIO", "Медиа и файлы: авторизованная отдача и стриминг с перемоткой."],
      en: ["Storage", "S3 / MinIO", "Media and files: authorized delivery and seekable streaming."],
    },
    tags: ["MinIO", "Streaming"],
  },
  {
    id: "chains",
    col: 4,
    y: 480,
    title: "Blockchains",
    sub: "BTC / EVM / TRON / SOL",
    info: {
      ru: ["Внешнее", "Блокчейны", "Bitcoin, сети EVM, TRON и Solana: депозиты, выплаты, газ и ресурсы."],
      en: ["External", "Blockchains", "Bitcoin, EVM networks, TRON and Solana: deposits, payouts, gas and resources."],
    },
    tags: ["BTC", "EVM", "TRON", "Solana"],
  },
];
