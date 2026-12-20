import type { Localized } from "@shared/i18n";

export type NodeId =
  "app" | "web" | "ext" | "gw" | "chat" | "calls" | "search" | "pay" | "kafka" | "pg" | "scylla" | "redis" | "s3";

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

export const VIEWBOX = { width: 1030, height: 442 } as const;
export const NODE_HEIGHT = 56;
export const DEFAULT_NODE: NodeId = "chat";
export const TOUR: readonly NodeId[] = ["chat", "calls", "search", "pay", "gw", "kafka", "app"];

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
  ["gw", "pay"],
  ["chat", "kafka"],
  ["calls", "kafka"],
  ["search", "kafka"],
  ["pay", "kafka"],
  ["kafka", "pg"],
  ["kafka", "scylla"],
  ["kafka", "redis"],
  ["kafka", "s3"],
];

export const NODES: readonly SystemNode[] = [
  {
    id: "app",
    col: 0,
    y: 90,
    title: "Flutter",
    sub: "iOS / Android",
    info: {
      ru: [
        "Клиент",
        "Мобильное приложение",
        "Flutter-клиенты: чаты, профиль, авторизация, истории, звонки, редактор фото, приём файлов из других приложений.",
      ],
      en: [
        "Client",
        "Mobile app",
        "Flutter clients: chats, profile, auth, stories, calls, photo editor, share intake from other apps.",
      ],
    },
    tags: ["Flutter", "Dart", "Bloc", "Drift", "LiveKit"],
  },
  {
    id: "web",
    col: 0,
    y: 205,
    title: "Next.js",
    sub: "web / admin",
    info: {
      ru: ["Клиент", "Веб и админки", "Лендинги и админки: поддержка, модерация, аналитика."],
      en: ["Client", "Web and admin", "Landing pages and admin panels: support, moderation, analytics."],
    },
    tags: ["Next.js", "React 19", "Tailwind", "TanStack Query"],
  },
  {
    id: "ext",
    col: 0,
    y: 320,
    title: "Extension",
    sub: "Manifest V3",
    info: {
      ru: [
        "Клиент",
        "Браузерный кошелёк",
        "Криптокошелёк в расширении Chrome: отправка и обмен. Перевёл на единый SDK и ускорил сборку в 6,5 раза.",
      ],
      en: [
        "Client",
        "Browser wallet",
        "Crypto wallet as a Chrome extension: send and swap. Moved it to a single SDK and made the build 6.5x faster.",
      ],
    },
    tags: ["React", "Vite", "CRXJS", "Manifest V3"],
  },
  {
    id: "gw",
    col: 1,
    y: 205,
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
        "Ядро чатов с нуля на событийной архитектуре: transactional outbox, обработка пачками, блокировки строк, ретраи с backoff, идемпотентность. Поверх: роли и модерация, каналы, приватность, медиа.",
      ],
      en: [
        "Service",
        "chat-service",
        "The chat core from scratch on an event-driven design: transactional outbox, batch processing, row locks, retries with backoff, idempotency. On top: roles and moderation, channels, privacy, media.",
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
        "Звонки с нуля: отдельные API и сигналинг, WebRTC/TURN, состояния звонка, несколько устройств, переподключение, доставка между инстансами через Redis, сквозное шифрование.",
      ],
      en: [
        "Service",
        "1:1 calls",
        "Calls from scratch: separate API and signaling, WebRTC/TURN, call states, multiple devices, reconnect, cross-instance delivery over Redis, end-to-end encryption.",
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
        "Embedding-service: эмбеддинги и переранжирование BGE-M3, pgvector плюс триграммы, фоновая индексация, ретраи и DLQ, метрики качества.",
      ],
      en: [
        "Service",
        "Hybrid search",
        "Embedding service: BGE-M3 embeddings and reranking, pgvector plus trigram search, background indexing, retries and DLQ, quality metrics.",
      ],
    },
    tags: ["BGE-M3", "pgvector", "pg_trgm", "DLQ"],
  },
  {
    id: "pay",
    col: 2,
    y: 370,
    title: "payments",
    sub: "escrow / ledger",
    info: {
      ru: [
        "Сервис",
        "Сделки и платежи",
        "Сделки с эскроу, споры, журнал операций и идемпотентность. Если денежная проверка не сходится, операция не проходит.",
      ],
      en: [
        "Service",
        "Deals and payments",
        "Deals with escrow, disputes, an operations ledger and idempotency. If a money check does not add up, the operation does not go through.",
      ],
    },
    tags: ["Escrow", "Idempotency", "Audit trail"],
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
];
