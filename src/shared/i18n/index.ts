export const LOCALES = ["ru", "en"] as const;

export type Locale = (typeof LOCALES)[number];

export type Localized<T = string> = Record<Locale, T>;

export const DEFAULT_LOCALE: Locale = "ru";

export const OG_LOCALE: Localized = { ru: "ru_RU", en: "en_US" };

export const LOCALE_LABEL: Localized = { ru: "RU", en: "EN" };

export function pick<T>(value: Localized<T>, locale: Locale): T {
  return value[locale];
}

export function localePath(locale: Locale): string {
  return locale === DEFAULT_LOCALE ? "/" : `/${locale}/`;
}

export function toLocale(value: string | undefined): Locale {
  return value === "en" ? "en" : DEFAULT_LOCALE;
}

export function formatNumber(value: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === "ru" ? "ru-RU" : "en-US").format(value);
}
