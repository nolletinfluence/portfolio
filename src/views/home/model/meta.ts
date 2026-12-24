import { workRefs } from "@entities/project";
import { pick, type Locale } from "@shared/i18n";

const META = {
  title: {
    ru: "Азим Боркоев — fullstack-разработчик в Бишкеке: Go, Next.js, Flutter",
    en: "Azim Borkoev — full-stack developer in Bishkek: Go, Next.js, Flutter",
  },
  description: {
    ru: "Люди пишут, звонят и платят через мой код. Проекты: P2PChat, Send, Mervey. Открыт к работе в штате и по контракту, удалённо или с релокацией.",
    en: "People chat, call and pay through my code. Projects: P2PChat, Send, Mervey. Open to full-time and contract work, remote or with relocation.",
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
    description: pick(META.description, locale),
    ogAlt: pick(META.ogAlt, locale),
    works: workRefs(locale),
    skipLabel: pick(META.skip, locale),
  };
}
