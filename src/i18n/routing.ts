import { defineRouting } from "next-intl/routing";

export const locales = [
  "en",
  "es",
  "fr",
  "de",
  "pt",
  "it",
  "nl",
  "ja",
  "ko",
  "zh-CN",
  "ru",
  "pl",
  "tr",
  "ar",
  "hi",
  "sv",
  "no",
  "da",
  "fi",
  "id",
  "vi",
  "fa",
  "th",
  "uk",
] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

export const localeLabels: Record<Locale, string> = {
  en: "English",
  es: "Español",
  fr: "Français",
  de: "Deutsch",
  pt: "Português",
  it: "Italiano",
  nl: "Nederlands",
  ja: "日本語",
  ko: "한국어",
  "zh-CN": "简体中文",
  ru: "Русский",
  pl: "Polski",
  tr: "Türkçe",
  ar: "العربية",
  hi: "हिन्दी",
  sv: "Svenska",
  no: "Norsk",
  da: "Dansk",
  fi: "Suomi",
  id: "Bahasa Indonesia",
  vi: "Tiếng Việt",
  fa: "فارسی",
  th: "ไทย",
  uk: "Українська",
};

export const rtlLocales: Locale[] = ["ar", "fa"];

export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: "as-needed",
  localeDetection: true,
  // The cookie is deliberately off: next-intl writes it whenever Accept-Language
  // disagrees with the resolved locale, which pins a first visit forever and
  // outranks Accept-Language on every later request. LanguageSwitcher writes an
  // explicit choice to KKS_LOCALE instead, and src/proxy.ts reads that.
  localeCookie: false,
  // The Link: header this emits uses raw locale codes (zh-CN) while the HTML
  // <link rel="alternate"> tags from alternatesFor() use zh-Hans. Only one
  // hreflang source should win, and the HTML tags are the canonical one.
  alternateLinks: false,
});

export function isLocale(value: string | undefined | null): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}

export function directionOf(locale: Locale): "ltr" | "rtl" {
  return rtlLocales.includes(locale) ? "rtl" : "ltr";
}
