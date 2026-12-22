import { pick, type Locale } from "@shared/i18n";

const META = {
  title: {
    ru: "Азим Боркоев — fullstack-разработчик: Go, веб и мобильные приложения",
    en: "Azim Borkoev — full-stack developer: Go, web and mobile apps",
  },
  description: {
    ru: "Азим Боркоев (nollet), fullstack-разработчик из Бишкека. Веду продукты от идеи до последнего деплоя: архитектура, бэкенд на Go, веб и мобильные приложения, серверы. P2PChat, Send, Mervey.",
    en: "Azim Borkoev (nollet), a full-stack developer from Bishkek. I take products from idea to the last deploy: architecture, Go backends, web and mobile apps, servers. P2PChat, Send, Mervey.",
  },
  ogAlt: {
    ru: "Портрет Азима Боркоева рассыпается на осколки. Fullstack-разработчик",
    en: "Azim Borkoev's portrait breaking into shards. Full-stack developer",
  },
  skip: { ru: "К работам", en: "Skip to work" },
} as const;

export function homeMeta(locale: Locale) {
  return {
    locale,
    title: pick(META.title, locale),
    description: pick(META.description, locale),
    ogAlt: pick(META.ogAlt, locale),
    skipLabel: pick(META.skip, locale),
  };
}
