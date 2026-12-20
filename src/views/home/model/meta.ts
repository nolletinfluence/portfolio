import { pick, type Locale } from "@shared/i18n";

const META = {
  title: {
    ru: "Азим Боркоев — Go-разработчик, бэкенд для финтеха и realtime",
    en: "Azim Borkoev — Go backend engineer for fintech and realtime",
  },
  description: {
    ru: "Азим Боркоев (nollet), бэкенд-разработчик на Go из Бишкека. Мессенджеры, звонки на WebRTC, поиск и мультичейн-платежи: P2PChat, Send, Mervey. Открыт к работе и проектам.",
    en: "Azim Borkoev (nollet), a Go backend engineer from Bishkek. Messengers, WebRTC calls, search and multi-chain payments: P2PChat, Send, Mervey. Open to roles and projects.",
  },
  ogAlt: {
    ru: "NOLLET. Азим Боркоев, бэкенд на Go для систем, где нельзя терять сообщения и деньги",
    en: "NOLLET. Azim Borkoev, Go backends for systems that can't lose a message or a cent",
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
