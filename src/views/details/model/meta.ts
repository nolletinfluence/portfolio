import { workRefs } from "@entities/project";
import { pick, type Locale } from "@shared/i18n";

export const DETAILS_PAGE = "details";

const META = {
  title: {
    ru: "Опыт и проекты: Go, Kafka, Next.js, Flutter — Азим Боркоев",
    en: "Experience and projects: Go, Kafka, Next.js, Flutter — Azim Borkoev",
  },
  description: {
    ru: "Что именно сделал Азим Боркоев в P2PChat, Send, Mervey и других продуктах, как устроены его системы на Go и Kafka, где работал и с какими технологиями.",
    en: "What Azim Borkoev built in P2PChat, Send, Mervey and other products, how his Go and Kafka systems are put together, where he worked and with which technologies.",
  },
  ogAlt: {
    ru: "Портрет Азима Боркоева. Fullstack-разработчик",
    en: "Portrait of Azim Borkoev. Full-stack developer",
  },
  crumb: { ru: "Подробнее", en: "Details" },
  skip: { ru: "К работам", en: "Skip to work" },
} as const;

export function detailsMeta(locale: Locale) {
  return {
    locale,
    page: DETAILS_PAGE,
    title: pick(META.title, locale),
    description: pick(META.description, locale),
    ogAlt: pick(META.ogAlt, locale),
    works: workRefs(locale),
    crumb: pick(META.crumb, locale),
    skipLabel: pick(META.skip, locale),
  };
}
