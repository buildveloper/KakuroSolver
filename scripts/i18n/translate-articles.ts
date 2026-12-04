/**
 * Translates the article corpus into every locale.
 *
 *   GROQ_API_KEY=gsk-... npm run i18n:articles
 *   npm run i18n:articles -- --locale ja --slug kakuro-techniques
 *   npm run i18n:articles -- --dry-run
 *
 * Design notes, mostly about spending as few tokens as possible:
 *
 * - Whole article per request. One system prompt amortised over ~60 segments
 *   instead of ~60 prompts, and the model sees the article's terminology so it
 *   stays consistent within the piece.
 * - Strings travel as a bare JSON array, no keys, no prose framing.
 * - Content-hash cache per (locale, article, segment). A re-run only pays for
 *   segments whose English changed, and an interrupted run resumes exactly
 *   where it stopped.
 * - `images[].alt` is skipped: nothing renders it, so translating it is waste.
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const sourcePath = join(here, "articles-en.json");
/**
 * One cache file per locale.
 *
 * A single shared file meant two concurrent runs each held the whole object in
 * memory and saved over each other, silently dropping the other's progress.
 * Per-locale files make concurrent runs safe, since a run only ever writes its
 * own locale's file.
 */
const cachePathFor = (locale: string) => join(here, "cache", `${locale}.json`);
const legacyCachePath = join(here, "articles-cache.json");
const outDir = join(root, "content", "articles", "i18n");

/**
 * Provider selection.
 *
 * Groq's free tier is capped at 8,000 tokens/minute, which puts the whole corpus
 * at roughly sixteen hours. DeepSeek allows far more throughput and costs about
 * $0.40 per locale for this volume, so `--provider deepseek` is the way to get
 * the corpus finished in one sitting. The default stays on Groq because that is
 * the key that exists without billing set up.
 */
const PROVIDERS = {
  groq: {
    url: "https://api.groq.com/openai/v1/chat/completions",
    model: "qwen/qwen3.8-27b",
    keyEnv: "GROQ_API_KEY",
    tpm: 8000,
    maxChars: 9000,
  },
  /**
   * Same key, different model — and Groq meters each model separately. qwen is
   * capped at 1,000 output tokens per minute, which is roughly a third of one
   * CJK article, so this exists mainly to get a second quota for the scripts
   * whose output is token-dense.
   */
  groq120: {
    url: "https://api.groq.com/openai/v1/chat/completions",
    model: "openai/gpt-oss-120b",
    keyEnv: "GROQ_API_KEY",
    tpm: 8000,
    maxChars: 9000,
  },
  deepseek: {
    url: "https://api.deepseek.com/chat/completions",
    model: "deepseek-flash",
    keyEnv: "DEEPSEEK_API_KEY",
    tpm: 200_000,
    maxChars: 24_000,
  },
} as const;

type ProviderName = keyof typeof PROVIDERS;

const DRY_RUN = process.argv.includes("--dry-run");
const arg = (name) => {
  const index = process.argv.indexOf(name);
  return index === -1 ? null : process.argv[index + 1];
};
const onlyLocale = arg("--locale");
const onlySlug = arg("--slug");

const providerName = (arg("--provider") ?? "groq") as ProviderName;
if (!(providerName in PROVIDERS)) {
  throw new Error(`Unknown provider "${providerName}" — use groq, groq120 or deepseek`);
}
const PROVIDER = PROVIDERS[providerName];

/**
 * Chunk size, in source characters.
 *
 * This is driven by the output budget rather than the input budget: Groq meters
 * output tokens per minute, and a CJK translation of N characters of English
 * produces roughly 0.6N characters of output. Keeping a chunk near this size
 * means one request's completion fits inside a single minute's allowance.
 */
const MAX_CHARS_PER_REQUEST = providerName === "deepseek" ? 24_000 : 2_200;

const LANGUAGES = {
  es: "Spanish (neutral Latin American)",
  fr: "French (France)",
  de: "German (Germany)",
  pt: "Portuguese (Brazil)",
  it: "Italian",
  nl: "Dutch",
  ja: "Japanese",
  ko: "Korean",
  "zh-CN": "Simplified Chinese",
  ru: "Russian",
  pl: "Polish",
  tr: "Turkish",
  ar: "Modern Standard Arabic",
  hi: "Hindi",
  sv: "Swedish",
  no: "Norwegian Bokmål",
  da: "Danish",
  fi: "Finnish",
  id: "Indonesian",
  vi: "Vietnamese",
  fa: "Persian (Farsi)",
  th: "Thai",
  uk: "Ukrainian",
};

type Article = {
  slug: string;
  title: string;
  description: string;
  titleTag: string;
  metaDescription: string;
  body: string;
  faq: { question: string; answer: string }[];
  internalLinks: string[];
};

type Cache = Record<string, Record<string, { h: string; t: string }>>;

const hash = (text: string) => createHash("sha256").update(text).digest("hex").slice(0, 16);

/**
 * Splits an article into ordered, independently translatable segments.
 * Body lines keep their order and blank-line structure, so reassembly is a join.
 */
function segmentsOf(article: Article): string[] {
  const blocks = article.body.split(/\n\n+/).map((block) => block.trim()).filter(Boolean);
  return [
    article.title,
    article.description,
    article.titleTag,
    article.metaDescription,
    ...blocks,
    ...article.faq.flatMap((item) => [item.question, item.answer]),
    ...article.internalLinks,
  ];
}

function rebuild(article: Article, translated: string[]): Article {
  const blocks = article.body.split(/\n\n+/).filter((block) => block.trim());
  const blockCount = blocks.length;
  // A chunk that failed twice is left empty; fall back to the English segment
  // so the article is still complete rather than half missing.
  const source = segmentsOf(article);
  const at = (index: number) => translated[index] ?? source[index];
  let i = 0;

  const title = at(i++);
  const description = at(i++);
  const titleTag = at(i++);
  const metaDescription = at(i++);
  const bodyBlocks = Array.from({ length: blockCount }, () => at(i++));

  const faq = article.faq.map(() => ({ question: at(i++), answer: at(i++) }));
  const internalLinks = article.internalLinks.map(() => at(i++));

  return {
    slug: article.slug,
    title,
    description,
    titleTag,
    metaDescription,
    body: bodyBlocks.join("\n\n"),
    faq,
    internalLinks,
  };
}

function chunkSegments(indices: number[], segments: string[]): number[][] {
  const chunks: number[][] = [];
  let current: number[] = [];
  let size = 0;
  for (const index of indices) {
    const length = segments[index].length;
    if (current.length > 0 && size + length > MAX_CHARS_PER_REQUEST) {
      chunks.push(current);
      current = [];
      size = 0;
    }
    current.push(index);
    size += length;
  }
  if (current.length) chunks.push(current);
  return chunks;
}

const SYSTEM = `You translate KakuroSolver's guide articles from English into the target language.

You receive a JSON object mapping numeric ids to English strings. Return a JSON object with exactly the same ids, each mapped to the translation. Nothing else — no commentary, no code fences.

Rules:
- One output value per input id. Never split a value into several entries and never merge two ids.
- Keep these exactly as they appear: {placeholders}, HTML tags, markdown syntax (##, ###, |, **, -, 1., :::tip, :::mistake), URLs, and numbers.
- Translate only prose. Leave digit combinations, grid dimensions and clue totals as digits.
- Use one consistent term per Kakuro concept throughout (run, clue cell, across, down, combination, naked single, hidden single, contradiction chain).
- Match the source register: instructional, direct, second person. Do not add or drop sentences.
- Never leave a value in English unless it is a proper noun (Kakuro, KakuroSolver, Paddle).`;

/** An error that retrying cannot fix — abort the whole run immediately. */
class FatalError extends Error {}

async function callGroq(
  apiKey: string,
  locale: string,
  batch: Record<string, string>,
  attempt = 1,
): Promise<Record<string, string>> {
  let response: Response;
  try {
    response = await fetch(PROVIDER.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        // A long-lived process reuses keep-alive sockets, and a stale one shows
        // up as an opaque "fetch failed" that fails the whole chunk. Closing
        // per request costs a handshake but removes that failure mode.
        Connection: "close",
      },
      body: JSON.stringify({
        model: PROVIDER.model,
        temperature: 0.1,
        // Groq enforces a per-minute OUTPUT ceiling, so this cannot be raised
        // freely — but it must be large enough that a chunk's whole answer fits.
        // Truncation produces "Unterminated string in JSON", which is why the
        // chunk size is kept small as well.
        max_completion_tokens: 3000,
        ...(providerName === "groq120" ? { reasoning_effort: "low" } : {}),
        messages: [
          { role: "system", content: SYSTEM },
          {
            role: "user",
            content: `Target language: ${LANGUAGES[locale] ?? locale}\n\n${JSON.stringify(batch)}`,
          },
        ],
      }),
    });
  } catch (error) {
    // Undici hides the useful part in `cause`; surface it and retry, because a
    // dropped socket says nothing about whether the request was valid.
    if (error instanceof FatalError) throw error;
    const cause = (error as { cause?: { code?: string; message?: string } }).cause;
    const detail = cause?.code ?? cause?.message ?? (error as Error).message;
    if (attempt > 6) throw new Error(`network: ${detail}`);
    await new Promise((resolve) => setTimeout(resolve, Math.min(30_000, 2000 * attempt)));
    return callGroq(apiKey, locale, batch, attempt + 1);
  }

  if (response.status === 429) {
    if (attempt > 6) throw new Error("rate limited");
    // Honour the server's hint when given, otherwise back off geometrically so a
    // saturated window has time to drain instead of being hammered.
    const retryAfter = Number(response.headers.get("retry-after") ?? "0");
    const wait = retryAfter > 0 ? (retryAfter + 2) * 1000 : Math.min(60_000, 5000 * attempt);
    await new Promise((resolve) => setTimeout(resolve, wait));
    return callGroq(apiKey, locale, batch, attempt + 1);
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    // 402 is a billing problem: retrying cannot fix it, and continuing would
    // grind through every remaining article producing nothing.
    if (response.status === 402 || /insufficient|balance/i.test(detail)) {
      throw new FatalError(
        `${providerName}: account has insufficient balance. Top up, or switch provider with --provider groq`,
      );
    }
    if (response.status === 401 || response.status === 403) {
      throw new FatalError(`${providerName}: rejected the API key (${response.status})`);
    }
    throw new Error(`${providerName} ${response.status}: ${detail.slice(0, 300)}`);
  }

  const data = (await response.json()) as {
    choices?: { message?: { content?: string }; finish_reason?: string }[];
  };
  const choice = data.choices?.[0];
  const content = choice?.message?.content?.trim() ?? "";

  // A cut-off completion yields "Unterminated string in JSON", which reads like
  // a model mistake but is really a budget problem. Name it as such.
  if (choice?.finish_reason === "length") {
    throw new Error("output truncated at the token limit — chunk was too large");
  }

  const cleaned = content.replace(/^```(?:json)?\s*/i, "").replace(/```$/, "").trim();

  const parsed = JSON.parse(cleaned) as Record<string, unknown>;
  if (parsed == null || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("model did not return a JSON object");
  }

  // Keyed by id, so a value that was split or merged shows up as a missing key
  // rather than silently shifting every following translation by one.
  const out: Record<string, string> = {};
  for (const id of Object.keys(batch)) {
    const value = parsed[id];
    if (typeof value !== "string" || !value.trim()) throw new Error(`missing translation for id ${id}`);
    out[id] = value;
  }
  return out;
}

/**
 * Groq enforces 8,000 tokens per rolling minute. Waiting a fixed interval after
 * each request does not respect a rolling window — several small chunks can
 * still add up past the ceiling and the next request 429s. This tracks what was
 * actually spent in the last minute and waits only as long as necessary.
 *
 * Estimates are deliberately pessimistic: chars/4 underestimates prose with
 * markup, and a Chinese or Japanese reply is far denser per character than
 * English. Under-estimating causes 429s and lost chunks; over-estimating only
 * costs a little wall-clock time.
 */
const TPM = PROVIDER.tpm;
const SPENT: { at: number; tokens: number }[] = [];

/**
 * Rough token count for text that is being SENT to the model.
 *
 * The input is always English, so it is about four characters per token
 * regardless of the target locale. Applying the CJK ratio to input as well
 * over-estimates by roughly 2.5x and throttles the run for no reason.
 */
function inputTokens(text: string): number {
  return Math.ceil(text.length / 3.5);
}

/**
 * Rough token count for text the model RETURNED, which is in the target
 * language. CJK and Thai are far denser per character than English, so each
 * character is worth close to a token rather than a quarter of one.
 */
function outputTokens(text: string, locale: string): number {
  const dense = ["ja", "ko", "zh-CN", "th"].includes(locale);
  return Math.ceil(dense ? text.length / 1.2 : text.length / 3);
}

async function pace(tokens: number): Promise<void> {
  SPENT.push({ at: Date.now(), tokens });
  for (;;) {
    const cutoff = Date.now() - 60_000;
    while (SPENT.length && SPENT[0].at < cutoff) SPENT.shift();

    const total = SPENT.reduce((sum, entry) => sum + entry.tokens, 0);
    if (total <= TPM) return;

    const oldest = SPENT[0];
    const waitMs = Math.max(1000, 60_000 - (Date.now() - oldest.at) + 1000);
    await new Promise((resolve) => setTimeout(resolve, waitMs));
  }
}

function checkStructure(source: Record<string, string>, translated: Record<string, string>): string[] {
  const problems: string[] = [];
  for (const [id, before] of Object.entries(source)) {
    const after = translated[id];
    if (after === undefined) {
      problems.push(`id ${id}: missing`);
      continue;
    }

    // Only a heading marker at the very start of the value is structural.
    // The `m` flag must not be used here: a URL with a `#anchor` in the middle
    // of a paragraph otherwise looks like a heading.
    const leadingHeading = (text: string) => (text.match(/^(#{2,4}) /)?.[1] ?? "");
    if (leadingHeading(before) !== leadingHeading(after)) {
      problems.push(`id ${id}: heading level changed`);
    }

    // A callout fence must survive if the source had one, but a translation is
    // allowed to place it on its own line rather than inline.
    for (const token of [":::tip", ":::mistake"]) {
      const want = before.split(token).length - 1;
      const got = after.split(token).length - 1;
      if (want !== got) problems.push(`id ${id}: ${token} count ${want} -> ${got}`);
    }

    // Table rows must keep their pipe count, or the table won't render.
    if (before.trim().startsWith("|")) {
      const pipes = (before.match(/\|/g) ?? []).length;
      const pipesOut = (after.match(/\|/g) ?? []).length;
      if (pipes !== pipesOut) problems.push(`id ${id}: table pipes ${pipes} -> ${pipesOut}`);
    }
  }
  return problems;
}

async function translateArticle(
  apiKey: string,
  locale: string,
  article: Article,
  cache: Cache,
): Promise<Article> {
  const localeCache = (cache[locale] ??= {});
  const segments = segmentsOf(article);
  const hashes = segments.map(hash);
  const translated = new Array<string>(segments.length);

  const pending: number[] = [];
  for (let i = 0; i < segments.length; i++) {
    const key = `${article.slug}:${i}`;
    const cached = localeCache[key];
    if (cached && cached.h === hashes[i]) translated[i] = cached.t;
    else pending.push(i);
  }

  if (pending.length === 0) return rebuild(article, translated);
  if (DRY_RUN) {
    console.log(`  ${locale}/${article.slug}: would translate ${pending.length} segments`);
    for (const i of pending) translated[i] = segments[i];
    return rebuild(article, translated);
  }

  let done = segments.length - pending.length;
  const failed: number[] = [];
  const chunks = chunkSegments(pending, segments);

  // Chunks are independent, so issue several at once. Serially, a four-chunk
  // article costs four round trips end to end; the token budget is not the
  // constraint at this size, latency is.
  const CHUNK_CONCURRENCY = Number(arg("--chunk-concurrency") ?? 4);

  async function runChunk(chunk: number[]): Promise<void> {
    const batch: Record<string, string> = {};
    for (const index of chunk) batch[index] = segments[index];

    /** Translates one batch, halving it if the answer does not fit. */
    async function attempt(batchToSend: Record<string, string>): Promise<Record<string, string>> {
      try {
        const result = await callGroq(apiKey, locale, batchToSend);
        const problems = checkStructure(batchToSend, result);
        if (problems.length) throw new Error(problems.slice(0, 3).join("; "));
        return result;
      } catch (error) {
        const message = (error as Error).message;
        const ids = Object.keys(batchToSend);
        // A truncated or structurally broken answer is usually just too much
        // text at once. Halving it succeeds where retrying the same size fails.
        if (ids.length > 1 && /truncated|Unterminated|missing translation|heading|pipes|fence/i.test(message)) {
          const half = Math.ceil(ids.length / 2);
          const left: Record<string, string> = {};
          const right: Record<string, string> = {};
          ids.forEach((id, position) => {
            if (position < half) left[id] = batchToSend[id];
            else right[id] = batchToSend[id];
          });
          const [a, b] = await Promise.all([attempt(left), attempt(right)]);
          return { ...a, ...b };
        }
        throw error;
      }
    }

    let result: Record<string, string>;
    try {
      result = await attempt(batch);
    } catch (error) {
      console.warn(
        `  ${locale}/${article.slug}: ${chunk.length} segments failed — ${(error as Error).message}`,
      );
      failed.push(...chunk);
      return;
    }

    for (const index of chunk) {
      translated[index] = result[index];
      localeCache[`${article.slug}:${index}`] = { h: hashes[index], t: result[index] };
    }

    done += chunk.length;
    console.log(`  ${locale}/${article.slug}: ${done}/${segments.length}`);

    const tokens =
      inputTokens(JSON.stringify(batch)) + outputTokens(JSON.stringify(result), locale);
    const t0 = Date.now();
    await pace(tokens);
    if (Date.now() - t0 > 2000) {
      console.log(`  ${locale}/${article.slug}: paced ${Math.round((Date.now() - t0) / 1000)}s`);
    }
  }

  for (let i = 0; i < chunks.length; i += CHUNK_CONCURRENCY) {
    await Promise.all(chunks.slice(i, i + CHUNK_CONCURRENCY).map(runChunk));
  }

  // One more pass over whatever still failed, after the tokens from this run
  // have aged out of the window. Most failures are saturation, not bad content,
  // so this usually clears them without abandoning the article.
  if (failed.length) {
    await pace(TPM);
    const retry: Record<string, string> = {};
    for (const index of failed) retry[index] = segments[index];
    try {
      const result = await callGroq(apiKey, locale, retry);
      const problems = checkStructure(retry, result);
      if (problems.length) throw new Error(problems.slice(0, 2).join("; "));
      for (const index of failed) {
        translated[index] = result[index];
        localeCache[`${article.slug}:${index}`] = { h: hashes[index], t: result[index] };
      }
      failed.length = 0;
    } catch (error) {
      if (error instanceof FatalError) throw error;
      console.warn(`  ${locale}/${article.slug}: still failing — ${(error as Error).message}`);
    }
  }

  // Persist what did succeed so the next run only retries the gaps, and never
  // write a partial article: the runtime would treat it as fully translated.
  for (const index of pending) {
    if (translated[index] !== undefined && !localeCache[`${article.slug}:${index}`]) {
      localeCache[`${article.slug}:${index}`] = { h: hashes[index], t: translated[index] };
    }
  }

  if (failed.length) {
    console.warn(`  ${locale}/${article.slug}: ${failed.length} segments outstanding, not saved`);
    return null;
  }

  return rebuild(article, translated);
}

/**
 * Serialises writes to one locale's cache file. Locales no longer share a file,
 * but a single run may still save from several chunk tasks at once.
 */
const writeQueues = new Map<string, Promise<void>>();

function save(locale: string, segments: Record<string, { h: string; t: string }>): Promise<void> {
  const path = cachePathFor(locale);
  const previous = writeQueues.get(locale) ?? Promise.resolve();
  const next = previous.then(async () => {
    if (DRY_RUN) return;
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, `${JSON.stringify(segments, null, 2)}\n`);
  });
  writeQueues.set(locale, next);
  return next;
}

function loadCache(locale: string): Record<string, { h: string; t: string }> {
  const path = cachePathFor(locale);
  if (existsSync(path)) {
    return JSON.parse(readFileSync(path, "utf8")) as Record<string, { h: string; t: string }>;
  }
  // The old shared file is still a valid source of segments for locales that
  // had completed before it was split; take what it has for this locale.
  if (existsSync(legacyCachePath)) {
    const legacy = JSON.parse(readFileSync(legacyCachePath, "utf8")) as Cache;
    return legacy[locale] ?? {};
  }
  return {};
}

async function main() {
  const articles = JSON.parse(readFileSync(sourcePath, "utf8")) as Article[];
  const { locales } = (await import("../../src/i18n/routing.ts")) as { locales: readonly string[] };

  const targets = locales.filter((l) => l !== "en" && (!onlyLocale || l === onlyLocale));
  const slugs = articles.filter((a) => !onlySlug || a.slug === onlySlug);
  if (!slugs.length) throw new Error(`Unknown slug "${onlySlug}"`);

  const apiKey = process.env[PROVIDER.keyEnv];
  if (!apiKey && !DRY_RUN) throw new Error(`${PROVIDER.keyEnv} is not set.`);

  if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });
  mkdirSync(join(here, "cache"), { recursive: true });

  // Turbopack resolves the locale imports at build time, so every locale needs a
  // file to exist even before its translation has started. An empty object means
  // "not translated yet", which the runtime treats as English + noindex.
  for (const locale of targets) {
    const path = join(outDir, `${locale}.json`);
    if (!existsSync(path)) writeFileSync(path, "{}\n");
  }

  // Each locale reads and writes only its own cache file, so separate runs can
  // be started for different locales at the same time.
  const CONCURRENCY = Number(arg("--concurrency") ?? (providerName === "deepseek" ? 4 : 1));

  for (let i = 0; i < targets.length; i += CONCURRENCY) {
    const slice = targets.slice(i, i + CONCURRENCY);
    await Promise.all(
      slice.map(async (locale) => {
        const outPath = join(outDir, `${locale}.json`);
        const existing: Record<string, Article> = existsSync(outPath)
          ? (JSON.parse(readFileSync(outPath, "utf8")) as Record<string, Article>)
          : {};
        const segments = loadCache(locale);
        const cache: Cache = { [locale]: segments };

        for (const article of slugs) {
          if (existing[article.slug]) continue;
          const result = await translateArticle(apiKey ?? "", locale, article, cache);
          if (result) existing[article.slug] = result;
          // Persist after every article so an interrupted run loses nothing.
          if (!DRY_RUN) {
            writeFileSync(outPath, `${JSON.stringify(existing, null, 2)}\n`);
            await save(locale, segments);
          }
        }

        console.log(`${locale}: ${Object.keys(existing).length}/${articles.length} articles`);
      }),
    );
  }
}

main().catch((error) => {
  if (error instanceof FatalError) {
    // Nothing was lost: every article already written stays on disk and the
    // cache means the next run resumes rather than restarting.
    console.error(`\nSTOPPED: ${error.message}`);
    console.error("Progress so far is on disk — re-run once the account is fixed.");
    process.exit(2);
  }
  console.error(`\nFAILED: ${(error as Error).message}`);
  process.exit(1);
});
