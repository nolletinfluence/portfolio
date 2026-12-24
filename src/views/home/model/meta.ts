import { workRefs } from "@entities/project";
import { pick, type Locale } from "@shared/i18n";

const META = {
  title: {
    ru: "Азим Боркоев, fullstack-разработчик из Бишкека. Go, Next.js, Flutter",
    en: "Azim Borkoev, full-stack developer from Bishkek. Go, Next.js, Flutter",
  },
  shareTitle: {
    ru: "Азим Боркоев. Люди пишут, звонят и платят через мой код",
    en: "Azim Borkoev. People chat, call and pay through my code",
  },
  description: {
    ru: "Делаю мессенджеры, звонки и платежи: сервисы на Go, сайты на Next.js, приложения на Flutter. Чаты и звонки P2PChat написал с нуля. Открыт к работе.",
    en: "I build messengers, calls and payments: Go services, Next.js sites, Flutter apps. Wrote P2PChat's chats and calls from scratch. Open to work.",
  },
  ogAlt: {
    ru: "Портрет Азима Боркоева. Fullstack-разработчик",
    en: "Portrait of Azim Borkoev. Full-stack developer",
  },
  skip: { ru: "К работам", en: "Skip to work" },
} as const;

export function homeMeta(locale: Locale) {
  return {
    locale,
    title: pick(META.title, locale),
    shareTitle: pick(META.shareTitle, locale),
    description: pick(META.description, locale),
    ogAlt: pick(META.ogAlt, locale),
    works: workRefs(locale),
    skipLabel: pick(META.skip, locale),
  };
}
