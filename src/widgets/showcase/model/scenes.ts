import type { ProjectId, Tone } from "@entities/project";
import type { Localized } from "@shared/i18n";

export interface Ping {
  readonly from: Localized;
  readonly text: Localized;
}

export interface ProductScene {
  readonly id: ProjectId;
  readonly what: Localized;
  readonly did: Localized;
  readonly ping?: Ping;
}

export const FACE_TONE: Tone = { bg: "#050505", ink: "#f4f1ea" };
export const STACK_TONE: Tone = { bg: "#0a0a0a", ink: "#f4f1ea" };
export const CONTACT_TONE: Tone = { bg: "#ffd23f", ink: "#0a0a0a" };

export const PRODUCT_SCENES: readonly ProductScene[] = [
  {
    id: "p2p",
    ping: {
      from: { ru: "P2PChat", en: "P2PChat" },
      text: { ru: "Алтынбек перевёл вам 50 USDT", en: "Altynbek sent you 50 USDT" },
    },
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
    ping: {
      from: { ru: "Айгерим", en: "Aigerim" },
      text: { ru: "Созвон через пять минут, подключайся", en: "Call in five minutes, join in" },
    },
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
    what: {
      ru: "Сайт технологической студии с живой 3D-планетой",
      en: "A technology studio's website with a live 3D planet",
    },
    did: { ru: "Сделал сайт и CMS. Next.js, three.js, Go", en: "Built the site and the CMS. Next.js, three.js, Go" },
  },
  {
    id: "bd",
    what: { ru: "Платформа, где учатся работать с AI", en: "A platform where people learn to work with AI" },
    did: {
      ru: "Сделал кабинет студента и связку с LMS. Go, Next.js, PostgreSQL",
      en: "Built the student home and the LMS integration. Go, Next.js, PostgreSQL",
    },
  },
  {
    id: "carpal",
    what: { ru: "Аренда машин в Кыргызстане", en: "Car rental in Kyrgyzstan" },
    did: {
      ru: "Сделал каталог и бронирование. Next.js, Fastify, PostgreSQL",
      en: "Built the catalog and booking. Next.js, Fastify, PostgreSQL",
    },
  },
  {
    id: "younee",
    ping: {
      from: { ru: "Younee", en: "Younee" },
      text: { ru: "Билет готов: 17 мая, филармония", en: "Your ticket is ready: 17 May, philharmonic" },
    },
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
