import type { Project } from "./types";

export const PROJECTS: readonly Project[] = [
  {
    id: "p2p",
    name: "P2PChat",
    url: "https://p2pchat.io/",
    domain: "p2pchat.io",
    roles: "Backend / Web / Extension",
    tier: "major",
    what: {
      ru: "Мессенджер и криптокошелёк в одном приложении: чаты, звонки, P2P-обмен и мультичейн-кошелёк.",
      en: "A messenger and crypto wallet in one app: chats, calls, P2P exchange and a multi-chain wallet.",
    },
    did: {
      ru: [
        "Chat-service с нуля: группы, реакции, прочтения, жалобы и медиа, доставка событий через Kafka",
        "Звонки 1:1 с нуля: WebRTC/TURN, несколько устройств, сквозное шифрование",
        "P2P-сделки и хранение средств: эскроу, споры, BTC, EVM, TRON и Solana, подпись транзакций через Vault",
        "Поиск по смыслу и по тексту: BGE-M3, pgvector, триграммы, фоновая индексация",
        "Партнёрская программа, админка операций и кошелёк в расширении Chrome, сборку которого ускорил в 6,5 раза",
      ],
      en: [
        "Chat-service from scratch: groups, reactions, read receipts, reports and media, with events delivered through Kafka",
        "1:1 calls from scratch: WebRTC/TURN, multiple devices, end-to-end encryption",
        "P2P deals and custody of funds: escrow, disputes, BTC, EVM, TRON and Solana, transactions signed through Vault",
        "Search by meaning and by text: BGE-M3, pgvector, trigrams, background indexing",
        "Partner program, an ops admin and a Chrome extension wallet whose build I made 6.5x faster",
      ],
    },
    tags: ["Go", "gRPC", "Kafka", "PostgreSQL", "Redis", "Next.js", "Manifest V3"],
    meta: { ru: "1 126 коммитов в 19 репозиториях", en: "1,126 commits across 19 repos" },
    links: [
      { label: "App Store", url: "https://apps.apple.com/kg/app/p2pchat-wallet/id6762747007" },
      { label: "Google Play", url: "https://play.google.com/store/apps/details?id=com.mervey.p2p" },
      {
        label: "Chrome Web Store",
        url: "https://chromewebstore.google.com/detail/p2p-chat-crypto-wallet/dljpmaonkkgfdgaplncoafeoidoaghbf",
      },
    ],
  },
  {
    id: "send",
    name: "Send",
    url: "https://send.mervey.io/",
    domain: "send.mervey.io",
    roles: "Backend / Mobile / Web",
    tier: "major",
    what: {
      ru: "Мессенджер для личных и групповых чатов, каналов, историй и созвонов.",
      en: "A messenger for private and group chats, channels, stories and meetings.",
    },
    did: {
      ru: [
        "Микросервисы на Go: сообщения, группы и каналы, realtime-доставка, медиа, уведомления, поиск",
        "Flutter-клиент: чаты, профиль, авторизация, истории и UI-кит",
        "Встречи на LiveKit с записью, ссылками-приглашениями и расписанием",
        "Админка на Next.js: модерация, официальные аккаунты, поддержка",
      ],
      en: [
        "Go microservices: messages, groups and channels, realtime delivery, media, notifications, search",
        "Flutter client: chats, profile, auth, stories and the UI kit",
        "LiveKit meetings with recording, invite links and scheduling",
        "Next.js admin: moderation, official accounts, support",
      ],
    },
    tags: ["Go", "Kafka", "OpenSearch", "LiveKit", "Flutter", "Next.js"],
    meta: { ru: "1 376 коммитов в 25 репозиториях", en: "1,376 commits across 25 repos" },
  },
  {
    id: "mervey",
    name: "Mervey",
    url: "https://mervey.io/ru",
    domain: "mervey.io",
    roles: "Frontend / Backend",
    tier: "major",
    what: { ru: "Сайт и CMS технологической студии.", en: "Website and CMS for a technology studio." },
    did: {
      ru: [
        "Лендинг по макету из Figma: интерактивная 3D-планета на three.js, карусель проектов, блог на двух языках",
        "CMS на Go и Next.js: блог и медиатека, автопубликация RU/EN, B2B-заявки с PDF-брифами",
      ],
      en: [
        "Landing from a Figma design: interactive three.js planet, project carousel, bilingual blog",
        "CMS on Go and Next.js: blog and media library, automatic RU/EN publishing, B2B leads with PDF briefs",
      ],
    },
    tags: ["Next.js", "three.js", "Go", "Gin", "MinIO"],
    meta: { ru: "165 коммитов", en: "165 commits" },
  },
  {
    id: "bd",
    name: "BestDevs",
    url: "https://best-devs.com/",
    domain: "best-devs.com",
    roles: "Fullstack",
    tier: "minor",
    what: { ru: "Платформа практического AI-образования.", en: "A platform for hands-on AI education." },
    did: {
      ru: [
        "Интеграция с LMS LearnHouse: запись на курсы, подписанные коллбэки, синхронизация каталога и прогресса",
        "Кабинет студента, CRM заявок и галерея работ",
      ],
      en: [
        "LearnHouse LMS integration: enrollment, signed callbacks, catalog and progress sync",
        "Student home, applicant CRM and a student work gallery",
      ],
    },
    tags: ["Go", "Next.js", "PostgreSQL"],
    meta: { ru: "123 коммита", en: "123 commits" },
  },
  {
    id: "carpal",
    name: "Carpal",
    url: "https://carpal.kg/",
    domain: "carpal.kg",
    roles: "Frontend / Backend",
    tier: "minor",
    what: {
      ru: "Аренда авто в Кыргызстане: посуточно и надолго, с водителем, туры в горы.",
      en: "Car rental in Kyrgyzstan: daily or long-term, with a driver, mountain tours.",
    },
    did: {
      ru: ["Каталог, фильтры и бронирование на Next.js, API на Fastify"],
      en: ["Catalog, filters and booking on Next.js, API on Fastify"],
    },
    tags: ["Next.js", "Fastify", "PostgreSQL"],
  },
  {
    id: "younee",
    name: "Younee",
    url: "https://younee.io/",
    domain: "younee.io",
    roles: "Frontend",
    tier: "minor",
    what: {
      ru: "Билеты на концерты, спектакли и спорт в одном приложении.",
      en: "Tickets to concerts, theatre and sports in one app.",
    },
    did: {
      ru: ["Сайт приложения на трёх языках: русском, английском и кыргызском"],
      en: ["The app's website in three languages: Russian, English and Kyrgyz"],
    },
    tags: [],
  },
];
