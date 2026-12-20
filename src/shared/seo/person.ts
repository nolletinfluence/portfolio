import type { Localized } from "../i18n";

export const PERSON = {
  name: { ru: "Азим Боркоев", en: "Azim Borkoev" } satisfies Localized,
  givenName: { ru: "Азим", en: "Azim" } satisfies Localized,
  familyName: { ru: "Боркоев", en: "Borkoev" } satisfies Localized,
  jobTitle: { ru: "Бэкенд-разработчик (Go)", en: "Backend engineer (Go)" } satisfies Localized,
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
    "Multi-chain custody",
    "Next.js",
    "Flutter",
  ],
} as const;
