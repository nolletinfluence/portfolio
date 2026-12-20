import type { Localized } from "@shared/i18n";

export interface Job {
  readonly company: string;
  readonly title: string;
  readonly when: Localized;
  readonly current: boolean;
  readonly role: Localized;
  readonly did?: Localized<readonly string[]>;
}

export const JOBS: readonly Job[] = [
  {
    company: "Mervey Ltd",
    title: "Software Engineer (Go)",
    when: { ru: "Янв 2026 — сейчас", en: "Jan 2026 — now" },
    current: true,
    role: {
      ru: "Бэкенд экосистем P2PChat, Send и Mervey: сообщения, звонки, медиа, поиск, уведомления, P2P-торговля, расчёты, модерация и внутренние платформы.",
      en: "Backend for the P2PChat, Send and Mervey ecosystems: messaging, calls, media, search, notifications, P2P trading, settlement, moderation and internal platforms.",
    },
    did: {
      ru: [
        "С нуля поднял chat-service на event-driven архитектуре: outbox, lease/batch, row-level locking, ретраи, идемпотентность",
        "Contract-first proto/OpenAPI, W3C trace через HTTP, gRPC, WebSocket и Kafka, OpenTelemetry и Prometheus",
        "Закрыл 2 critical и 2 high уязвимости в браузерном расширении",
      ],
      en: [
        "Built chat-service from scratch as event-driven: outbox, lease/batch, row-level locking, retries, idempotency",
        "Contract-first proto/OpenAPI, W3C tracing across HTTP, gRPC, WebSocket and Kafka, OpenTelemetry and Prometheus",
        "Fixed 2 critical and 2 high security issues in the browser extension",
      ],
    },
  },
  {
    company: "Jaryq Lab",
    title: "Frontend Developer",
    when: { ru: "Июн 2025 — янв 2026", en: "Jun 2025 — Jan 2026" },
    current: false,
    role: {
      ru: "Две веб-платформы на Next.js и два мобильных продукта на React Native и Expo в продакшене. Core Web Vitals, SEO, аналитика, CI/CD и публикация в сторах.",
      en: "Shipped two Next.js web platforms and two React Native / Expo mobile products. Core Web Vitals, SEO, analytics, CI/CD and store releases.",
    },
  },
  {
    company: "Freelance",
    title: "Frontend Developer",
    when: { ru: "Фев 2025 — июн 2025", en: "Feb 2025 — Jun 2025" },
    current: false,
    role: {
      ru: "Многоязычный корпоративный сайт для бренда Gappo из ОАЭ на React и Tailwind. MVP меньше чем за месяц.",
      en: "Multilingual corporate site for Gappo, a UAE brand, on React and Tailwind. MVP in under a month.",
    },
  },
  {
    company: "Oracle Digital",
    title: "Frontend Developer",
    when: { ru: "Ноя 2023 — фев 2025", en: "Nov 2023 — Feb 2025" },
    current: false,
    role: {
      ru: "Интерфейсы контент-платформы, корпоративных сайтов и финтех-продукта для банка на React, Next.js и TypeScript.",
      en: "Interfaces for a content platform, corporate sites and a fintech product for a bank on React, Next.js and TypeScript.",
    },
  },
];
