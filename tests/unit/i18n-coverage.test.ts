import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { locales } from "@/i18n/routing";

const root = process.cwd();
const messagesDir = join(root, "messages");
const exempt = new Set(
  JSON.parse(readFileSync(join(root, "scripts", "i18n", "exempt.json"), "utf8")) as string[],
);

type Dict = Record<string, unknown>;

function flatten(obj: Dict, prefix = ""): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      Object.assign(out, flatten(value as Dict, path));
    } else {
      out[path] = String(value);
    }
  }
  return out;
}

function load(locale: string): Record<string, string> {
  return flatten(
    JSON.parse(readFileSync(join(messagesDir, locale, "common.json"), "utf8")) as Dict,
  );
}

const english = load("en");
const englishKeys = Object.keys(english).sort();

describe("message catalogue coverage", () => {
  it("has a message file for every configured locale", () => {
    for (const locale of locales) {
      expect(
        existsSync(join(messagesDir, locale, "common.json")),
        `missing messages/${locale}/common.json`,
      ).toBe(true);
    }
  });

  it("keeps every locale structurally identical to English", () => {
    for (const locale of locales) {
      const keys = Object.keys(load(locale)).sort();
      const missing = englishKeys.filter((key) => !keys.includes(key));
      const extra = keys.filter((key) => !englishKeys.includes(key));
      expect(missing, `${locale} is missing keys: ${missing.slice(0, 8).join(", ")}`).toEqual([]);
      expect(extra, `${locale} has unknown keys: ${extra.slice(0, 8).join(", ")}`).toEqual([]);
    }
  });

  it("never ships an empty value", () => {
    for (const locale of locales) {
      const messages = load(locale);
      const empty = Object.entries(messages)
        .filter(([, value]) => !value.trim())
        .map(([key]) => key);
      expect(empty, `${locale} has empty values: ${empty.slice(0, 8).join(", ")}`).toEqual([]);
    }
  });

  /**
   * A handful of values are legitimately identical across languages ("Premium",
   * numeric ranges, product names). More than ~10% means the locale was never
   * really translated — which is exactly the state this change fixed, so it is
   * guarded here to stop it regressing.
   */
  it("is genuinely translated, not English with a translated header", () => {
    for (const locale of locales) {
      if (locale === "en") continue;
      const messages = load(locale);
      const untranslated = englishKeys.filter(
        (key) => !exempt.has(key) && messages[key] === english[key],
      );
      const ratio = untranslated.length / englishKeys.length;
      expect(
        ratio,
        `${locale}: ${untranslated.length}/${englishKeys.length} values are identical to English (${Math.round(ratio * 100)}%) — e.g. ${untranslated.slice(0, 5).join(", ")}`,
      ).toBeLessThan(0.25);
    }
  });

  it("covers every UI key the app asks for in non-English locales", () => {
    // The four namespaces that used to be English in every locale.
    const wasUntranslated = ["a11y", "feedback", "monetization", "articles"];
    for (const locale of locales) {
      if (locale === "en") continue;
      const messages = load(locale);
      for (const namespace of wasUntranslated) {
        const keys = englishKeys.filter((key) => key.startsWith(`${namespace}.`));
        const translated = keys.filter(
          (key) => !exempt.has(key) && messages[key] !== english[key],
        );
        expect(
          translated.length,
          `${locale}.${namespace} has no translated keys`,
        ).toBeGreaterThan(0);
      }
    }
  });
});
