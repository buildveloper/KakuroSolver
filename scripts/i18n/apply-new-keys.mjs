import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import a from "./new-keys-a.mjs";
import b from "./new-keys-b.mjs";
import c from "./new-keys-c.mjs";
import d from "./new-keys-d.mjs";
import e from "./new-keys-e.mjs";
import f from "./new-keys-f.mjs";
import g from "./new-keys-g.mjs";
import h from "./new-keys-h.mjs";
import i from "./new-keys-i.mjs";

const bundles = [a, b, c, d, e, f, g, h, i];
const messagesDir = join(process.cwd(), "messages");

function setPath(target, key, value) {
  const parts = key.split(".");
  let cursor = target;
  for (const part of parts.slice(0, -1)) {
    if (typeof cursor[part] !== "object" || cursor[part] === null) cursor[part] = {};
    cursor = cursor[part];
  }
  cursor[parts[parts.length - 1]] = value;
}

function flatten(obj, prefix = "") {
  const out = {};
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      Object.assign(out, flatten(value, path));
    } else out[path] = value;
  }
  return out;
}

/** Rebuild the object in English key order so diffs stay stable. */
function reorder(english, messages) {
  const out = {};
  for (const key of Object.keys(flatten(english))) {
    if (key in messages) setPath(out, key, messages[key]);
  }
  return out;
}

const english = JSON.parse(readFileSync(join(messagesDir, "en", "common.json"), "utf8"));
const englishFlat = flatten(english);

let total = 0;
for (const bundle of bundles) {
  for (const [locale, entries] of Object.entries(bundle)) {
    const file = join(messagesDir, locale, "common.json");
    const dict = JSON.parse(readFileSync(file, "utf8"));
    const flat = flatten(dict);

    let added = 0;
    for (const [key, value] of Object.entries(entries)) {
      if (!(key in englishFlat)) {
        console.log(`SKIP ${locale}: ${key} is not an English key`);
        continue;
      }
      if (key in flat && flat[key] !== englishFlat[key]) continue;
      flat[key] = value;
      added++;
    }

    if (added === 0) {
      console.log(`${locale.padEnd(6)} no change`);
      continue;
    }

    writeFileSync(file, `${JSON.stringify(reorder(english, flat), null, 2)}\n`);
    console.log(`${locale.padEnd(6)} added ${added} / ${Object.keys(entries).length}`);
    total += added;
  }
}

console.log(`\nmerged ${total} translations`);
