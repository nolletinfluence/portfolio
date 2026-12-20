import { pick, type Locale } from "@shared/i18n";

const META = {
  title: {
    ru: "Азим Боркоев — продукты от идеи до деплоя: Go, веб и мобильные приложения",
    en: "Azim Borkoev — products from idea to deploy: Go, web and mobile apps",
  },
  description: {
    ru: "Азим Боркоев (nollet), Software Engineer из Бишкека. Веду продукты от идеи до последнего деплоя: архитектура, бэкенд на Go, веб и мобильные приложения, серверы. P2PChat, Send, Mervey.",
    en: "Azim Borkoev (nollet), a software engineer from Bishkek. I take products from idea to the last deploy: architecture, Go backends, web and mobile apps, servers. P2PChat, Send, Mervey.",
  },
  ogAlt: {
    ru: "NOLLET. Азим Боркоев, веду продукты от идеи до последнего деплоя",
    en: "NOLLET. Azim Borkoev, I take products from idea to the last deploy",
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
