import type { Localized } from "@shared/i18n";

export interface StackRow {
  readonly unit: string;
  readonly title: Localized;
  readonly items: readonly string[];
}

export const STACK: readonly StackRow[] = [
  {
    unit: "U1",
    title: { ru: "Бэкенд", en: "Backend" },
    items: ["Go", "gRPC", "REST / OpenAPI", "WebSocket", "WebRTC / TURN", "Fastify"],
  },
  {
    unit: "U2",
    title: { ru: "Данные", en: "Data" },
    items: ["PostgreSQL", "ScyllaDB", "Redis", "Kafka", "pgvector", "OpenSearch", "S3 / MinIO"],
  },
  {
    unit: "U3",
    title: { ru: "Клиенты", en: "Clients" },
    items: ["Next.js", "React", "TypeScript", "Flutter", "React Native", "Manifest V3"],
  },
  {
    unit: "U4",
    title: { ru: "Инфраструктура", en: "Infrastructure" },
    items: ["Docker", "GitLab CI", "OpenTelemetry", "Prometheus", "Vault"],
  },
];
