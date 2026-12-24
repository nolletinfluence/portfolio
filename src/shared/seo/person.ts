import type { Localized } from "../i18n";

export const PERSON = {
  name: { ru: "Азим Боркоев", en: "Azim Borkoev" } satisfies Localized,
  givenName: { ru: "Азим", en: "Azim" } satisfies Localized,
  familyName: { ru: "Боркоев", en: "Borkoev" } satisfies Localized,
  jobTitle: { ru: "Fullstack-разработчик", en: "Full-stack developer" } satisfies Localized,
  bio: {
    ru: "Fullstack-разработчик из Бишкека: сервисы на Go, сайты на Next.js, приложения на Flutter. Мессенджеры, звонки и платежи.",
    en: "Full-stack developer from Bishkek: Go services, Next.js sites, Flutter apps. Messengers, calls and payments.",
  } satisfies Localized,
  city: { ru: "Бишкек", en: "Bishkek" } satisfies Localized,
  country: "KG",
  employer: { name: "Mervey Ltd", url: "https://mervey.io" },
  knowsAbout: [
    "Go",
    "Distributed systems",
    "Event-driven architecture",
    "Transactional outbox",
    "Kafka",
    "PostgreSQL",
    "ScyllaDB",
    "Redis",
    "gRPC",
    "WebRTC",
    "pgvector",
    "Next.js",
    "Flutter",
  ],
} as const;
