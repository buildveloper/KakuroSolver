import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { locales } from "@/i18n/routing";

const messagesDir = join(process.cwd(), "messages");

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

const PLACEHOLDER = /\{(\w+)\}/g;
const TAG = /<\/?([a-zA-Z]+)\s*>/g;

/** `{count}` and `<strong>` are code, not prose: a translation may not touch them. */
function tokens(text: string): string[] {
  return [
    ...[...text.matchAll(PLACEHOLDER)].map((m) => `{${m[1]}}`),
    ...[...text.matchAll(TAG)].map((m) => `<${m[1]}>`),
  ].sort();
}

const english = load("en");

describe("translation placeholders and rich-text tags", () => {
  it("preserves every {placeholder} and HTML tag per key", () => {
    for (const locale of locales) {
      if (locale === "en") continue;
      const messages = load(locale);
      const broken: string[] = [];

      for (const [key, source] of Object.entries(english)) {
        const target = messages[key];
        if (target === undefined) continue;
        const want = tokens(source).join("|");
        const got = tokens(target).join("|");
        if (want !== got) {
          broken.push(`${key}: expected [${want || "none"}] got [${got || "none"}]`);
        }
      }

      expect(
        broken,
        `${locale} has ${broken.length} broken placeholder(s):\n${broken.slice(0, 10).join("\n")}`,
      ).toEqual([]);
    }
  });

  it("has no unresolved rich-text tag in any locale", () => {
    for (const locale of locales) {
      const messages = load(locale);
      const unbalanced: string[] = [];
      for (const [key, value] of Object.entries(messages)) {
        for (const match of value.matchAll(TAG)) {
          const isClose = match[0].startsWith("</");
          const name = match[1];
          const opens = [...value.matchAll(new RegExp(`<${name}\\s*>`, "g"))].length;
          const closes = [...value.matchAll(new RegExp(`</${name}\\s*>`, "g"))].length;
          if (!isClose && opens !== closes) unbalanced.push(`${key}: <${name}> ${opens}/${closes}`);
        }
      }
      expect(
        [...new Set(unbalanced)],
        `${locale} has unbalanced tags: ${unbalanced.slice(0, 5).join(", ")}`,
      ).toEqual([]);
    }
  });

  /**
   * These scripts are the ones most likely to mangle or drop a placeholder,
   * especially RTL and non-Latin ones, so they are asserted explicitly rather
   * than relying on the general check alone.
   */
  it.each(["ja", "ko", "zh-CN", "ar", "fa", "hi", "th", "ru", "uk"])(
    "keeps placeholders intact in %s",
    (locale) => {
      const messages = load(locale);
      const checks: [string, string][] = [
        ["solver.stepOf", "{current}"],
        ["solver.combinationsCount", "{count}"],
        ["a11y.gridLabel", "{width}"],
        ["feedback.messageHint", "{max}"],
        ["pricing.yearlyNote", "{percent}"],
        ["footer.copyright", "{year}"],
      ];
      for (const [key, placeholder] of checks) {
        expect(messages[key], `${locale} is missing ${key}`).toContain(placeholder);
      }
    },
  );
});
