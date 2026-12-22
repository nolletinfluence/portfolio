import type { ProjectId } from "@entities/project";
import type { Localized } from "@shared/i18n";

export interface Tone {
  readonly bg: string;
  readonly ink: string;
}

export interface ProductScene extends Tone {
  readonly id: ProjectId;
  readonly what: Localized;
  readonly did: Localized;
}

export const FACE_TONE: Tone = { bg: "#050505", ink: "#f4f1ea" };
export const STACK_TONE: Tone = { bg: "#0a0a0a", ink: "#f4f1ea" };
export const CONTACT_TONE: Tone = { bg: "#ffd23f", ink: "#0a0a0a" };

export const PRODUCT_SCENES: readonly ProductScene[] = [
  {
    id: "p2p",
    bg: "#ffd23f",
    ink: "#0a0a0a",
    what: {
      ru: "Переписка, звонки и криптокошелёк в одном приложении",
      en: "Chats, calls and a crypto wallet in one app",
    },
    did: {
      ru: "С нуля написал чаты и звонки. Go, Kafka, WebRTC, PostgreSQL",
      en: "Built chats and calls from scratch. Go, Kafka, WebRTC, PostgreSQL",
    },
  },
  {
    id: "send",
    bg: "#2f55d4",
    ink: "#ffffff",
    what: {
      ru: "Мессенджер с каналами, историями и созвонами",
      en: "A messenger with channels, stories and meetings",
    },
    did: {
      ru: "Пишу сервисы на Go и приложение на Flutter. Kafka, LiveKit, OpenSearch",
      en: "I write the Go services and the Flutter app. Kafka, LiveKit, OpenSearch",
    },
  },
  {
    id: "mervey",
    bg: "#ff4d1f",
    ink: "#0a0a0a",
    what: {
      ru: "Сайт технологической студии с живой 3D-планетой",
      en: "A technology studio's website with a live 3D planet",
    },
    did: { ru: "Сделал сайт и CMS. Next.js, three.js, Go", en: "Built the site and the CMS. Next.js, three.js, Go" },
  },
  {
    id: "bd",
    bg: "#dfe4ec",
    ink: "#0d1b33",
    what: { ru: "Платформа, где учатся работать с AI", en: "A platform where people learn to work with AI" },
    did: {
      ru: "Сделал кабинет студента и связку с LMS. Go, Next.js, PostgreSQL",
      en: "Built the student home and the LMS integration. Go, Next.js, PostgreSQL",
    },
  },
  {
    id: "carpal",
    bg: "#a80f1c",
    ink: "#ffffff",
    what: { ru: "Аренда машин в Кыргызстане", en: "Car rental in Kyrgyzstan" },
    did: {
      ru: "Сделал каталог и бронирование. Next.js, Fastify, PostgreSQL",
      en: "Built the catalog and booking. Next.js, Fastify, PostgreSQL",
    },
  },
  {
    id: "younee",
    bg: "#ffb3c1",
    ink: "#3d0714",
    what: { ru: "Билеты на концерты, спектакли и спорт", en: "Tickets to concerts, theatre and sports" },
    did: { ru: "Сделал фронтенд сайта на трёх языках", en: "Built the website frontend in three languages" },
  },
];

export interface StackGroup {
  readonly title: Localized;
  readonly items: readonly string[];
}

export const STACK_GROUPS: readonly StackGroup[] = [
  { title: { ru: "Бэкенд", en: "Backend" }, items: ["Go", "gRPC", "WebSocket", "WebRTC"] },
  { title: { ru: "Данные", en: "Data" }, items: ["PostgreSQL", "Kafka", "Redis", "ScyllaDB"] },
  {
    title: { ru: "Веб и мобильные", en: "Web and mobile" },
    items: ["Next.js", "TypeScript", "Flutter", "React Native"],
  },
  { title: { ru: "Инфраструктура", en: "Infrastructure" }, items: ["Docker", "GitLab CI", "Prometheus"] },
];
