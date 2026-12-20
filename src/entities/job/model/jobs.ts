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
      ru: "Бэкенд для P2PChat, Send и Mervey: сообщения, звонки, медиа, поиск, уведомления, P2P-торговля и внутренние сервисы.",
      en: "Backend for P2PChat, Send and Mervey: messaging, calls, media, search, notifications, P2P trading and internal services.",
    },
    did: {
      ru: [
        "Chat-service с нуля на событиях: outbox, обработка пачками, блокировки строк, ретраи, идемпотентность",
        "Контракты сначала в proto и OpenAPI, сквозной трейсинг через HTTP, gRPC, WebSocket и Kafka, метрики в Prometheus",
        "Закрыл 2 критические и 2 серьёзные уязвимости в браузерном расширении",
      ],
      en: [
        "Chat-service from scratch on events: outbox, batch processing, row locks, retries, idempotency",
        "Contracts first in proto and OpenAPI, end-to-end tracing across HTTP, gRPC, WebSocket and Kafka, metrics in Prometheus",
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
      ru: "Две веб-платформы на Next.js и два мобильных приложения на React Native и Expo. Скорость загрузки, SEO, аналитика, CI/CD и публикация в сторах.",
      en: "Two web platforms on Next.js and two mobile apps on React Native and Expo. Page speed, SEO, analytics, CI/CD and store releases.",
    },
  },
  {
    company: "Freelance",
    title: "Frontend Developer",
    when: { ru: "Фев 2025 — июн 2025", en: "Feb 2025 — Jun 2025" },
    current: false,
    role: {
      ru: "Многоязычный корпоративный сайт для бренда Gappo из ОАЭ на React и Tailwind. Первая версия за месяц.",
      en: "Multilingual corporate site for Gappo, a UAE brand, on React and Tailwind. First version in a month.",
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
