import type { Localized } from "@shared/i18n";

export interface StackItem {
  readonly name: string;
  readonly note: Localized;
  readonly match?: readonly string[];
  readonly also?: readonly string[];
}

export interface StackRow {
  readonly unit: string;
  readonly title: Localized;
  readonly items: readonly StackItem[];
}

export const STACK: readonly StackRow[] = [
  {
    unit: "U1",
    title: { ru: "Бэкенд", en: "Backend" },
    items: [
      {
        name: "Go",
        note: {
          ru: "Основной язык: микросервисы, API, воркеры, CMS",
          en: "Main language: microservices, APIs, workers, a CMS",
        },
      },
      {
        name: "gRPC",
        note: {
          ru: "Контракты между сервисами и gateway через grpc-gateway",
          en: "Contracts between services and the gateway via grpc-gateway",
        },
      },
      {
        name: "REST / OpenAPI",
        note: { ru: "API для веба, админок и интеграций", en: "APIs for web, admin panels and integrations" },
      },
      {
        name: "WebSocket",
        note: { ru: "Realtime: сообщения, статусы, события звонков", en: "Realtime: messages, statuses, call events" },
      },
      {
        name: "WebRTC / TURN",
        note: {
          ru: "Звонки с нуля: сигнализация, несколько устройств, шифрование",
          en: "Calls from scratch: signaling, multiple devices, encryption",
        },
        match: ["LiveKit"],
        also: ["p2p"],
      },
      {
        name: "Fastify",
        note: { ru: "API каталога и бронирования", en: "Catalog and booking API" },
      },
    ],
  },
  {
    unit: "U2",
    title: { ru: "Данные", en: "Data" },
    items: [
      {
        name: "PostgreSQL",
        note: {
          ru: "Основная база: транзакции, outbox, миграции",
          en: "Main database: transactions, outbox, migrations",
        },
      },
      {
        name: "ScyllaDB",
        note: { ru: "Сообщения в больших объёмах с ровной задержкой", en: "High-volume messages with steady latency" },
      },
      {
        name: "Redis",
        note: { ru: "Pub/sub между инстансами, присутствие онлайн", en: "Cross-instance pub/sub, online presence" },
      },
      {
        name: "Kafka",
        note: { ru: "Шина событий: outbox, ретраи, DLQ", en: "Event bus: outbox, retries, DLQ" },
      },
      {
        name: "pgvector",
        note: { ru: "Поиск по смыслу на эмбеддингах BGE-M3", en: "Semantic search on BGE-M3 embeddings" },
        also: ["p2p"],
      },
      {
        name: "OpenSearch",
        note: { ru: "Полнотекстовый поиск", en: "Full-text search" },
      },
      {
        name: "S3 / MinIO",
        note: {
          ru: "Медиа и файлы: отдача по правам, стриминг",
          en: "Media and files: authorized delivery, streaming",
        },
        match: ["MinIO"],
      },
    ],
  },
  {
    unit: "U3",
    title: { ru: "Клиенты", en: "Clients" },
    items: [
      {
        name: "Next.js",
        note: { ru: "Лендинги, кабинеты, админки, CMS", en: "Landing pages, dashboards, admin panels, a CMS" },
      },
      {
        name: "React",
        note: { ru: "Интерфейсы веба и расширения", en: "Web and extension interfaces" },
        match: ["Next.js", "Manifest V3"],
      },
      {
        name: "TypeScript",
        note: { ru: "Весь фронтенд и сервисы на Node", en: "All frontend and Node services" },
        match: ["Next.js", "Fastify"],
      },
      {
        name: "Flutter",
        note: { ru: "Мобильный клиент: чаты, истории, звонки", en: "Mobile client: chats, stories, calls" },
      },
      {
        name: "React Native",
        note: { ru: "Кроссплатформенные мобильные приложения", en: "Cross-platform mobile apps" },
      },
      {
        name: "Manifest V3",
        note: {
          ru: "Расширение Chrome с кошельком, сборка быстрее в 6,5 раза",
          en: "Chrome extension with a wallet, 6.5x faster build",
        },
      },
    ],
  },
  {
    unit: "U4",
    title: { ru: "Инфраструктура", en: "Infrastructure" },
    items: [
      {
        name: "Docker",
        note: { ru: "Сборка и запуск каждого сервиса", en: "Building and running every service" },
      },
      {
        name: "GitLab CI",
        note: { ru: "Пайплайны: тесты, сборка, выкатка", en: "Pipelines: tests, builds, rollouts" },
      },
      {
        name: "OpenTelemetry",
        note: { ru: "Трейсы через gateway и сервисы", en: "Traces across the gateway and services" },
      },
      {
        name: "Prometheus",
        note: { ru: "Метрики и алерты", en: "Metrics and alerts" },
      },
      {
        name: "Vault",
        note: { ru: "Секреты сервисов", en: "Service secrets" },
      },
    ],
  },
];
