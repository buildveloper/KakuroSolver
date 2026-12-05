import type { Locale } from "@/i18n/routing";

/**
 * Country → language, used only when the visitor has not chosen a language and
 * the request carries no usable Accept-Language.
 *
 * The list is deliberately conservative: dialects that share a page (all Spanish
 * variants, all Arabic) map to the one locale that exists, and countries with
 * several official languages are left out so Accept-Language decides.
 */
export const COUNTRY_LOCALE: Record<string, Locale> = {
  // Spanish
  ES: "es", MX: "es", AR: "es", CO: "es", CL: "es", PE: "es", VE: "es",
  EC: "es", GT: "es", CU: "es", BO: "es", DO: "es", HN: "es", PY: "es",
  SV: "es", NI: "es", CR: "es", PA: "es", UY: "es", PR: "es",

  // Portuguese
  BR: "pt", PT: "pt", AO: "pt", MZ: "pt", CV: "pt", GW: "pt", ST: "pt", TL: "pt",

  // French
  FR: "fr", LU: "fr", MC: "fr", CI: "fr", SN: "fr", ML: "fr", BF: "fr",
  NE: "fr", TG: "fr", BJ: "fr", CM: "fr", GA: "fr", CD: "fr", MG: "fr", HT: "fr",

  // German
  DE: "de", AT: "de", LI: "de",

  // Italian
  IT: "it", SM: "it", VA: "it",

  // Dutch
  NL: "nl", SR: "nl",

  // East Asia
  JP: "ja", KR: "ko", CN: "zh-CN", TW: "zh-CN", HK: "zh-CN", MO: "zh-CN", SG: "zh-CN",

  // Cyrillic
  RU: "ru", BY: "ru", KZ: "ru", KG: "ru", UA: "uk",

  // Other Europe
  PL: "pl", TR: "tr", CY: "tr", SE: "sv", NO: "no", DK: "da", FI: "fi",

  // Middle East
  SA: "ar", AE: "ar", EG: "ar", DZ: "ar", MA: "ar", TN: "ar", LY: "ar",
  JO: "ar", KW: "ar", QA: "ar", BH: "ar", OM: "ar", YE: "ar", SD: "ar",
  SY: "ar", IQ: "ar", LB: "ar", PS: "ar", MR: "ar", IR: "fa", AF: "fa",

  // South and Southeast Asia
  IN: "hi", NP: "hi", ID: "id", VN: "vi", TH: "th",
};

/**
 * Crawlers must never be geo-redirected: Googlebot resolves from US IPs, so a
 * country-based redirect would hide every translation from the index. They get
 * the hreflang cluster and pick for themselves.
 */
export const BOT_USER_AGENT =
  /bot|crawler|spider|crawling|slurp|bingpreview|facebookexternalhit|embedly|quora link preview|pinterest|vkshare|w3c_validator|lighthouse|pagespeed|headless/i;
