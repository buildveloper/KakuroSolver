/**
 * Packages skills/kakuro-solver as a zip with SKILL.md at the archive root.
 *
 *   node scripts/package-skill.mjs
 *   -> dist/kakuro-solver-skill.zip
 *
 * Two deliberate choices:
 *
 * 1. The archive is built from an allow-list. This repository has
 *    `tmp-jwt-private-key.pem`, `admin-credentials.txt`, `.env.local` and
 *    `.env.production.local` at the root, so a wildcard copy is not an option.
 * 2. The zip is written here rather than by shelling out to `zip`, which is
 *    absent on Windows and not guaranteed in CI. Store-only (no compression),
 *    which is valid zip and keeps the writer small.
 */
import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

const SKILL = "kakuro-solver";
const source = join(process.cwd(), "skills", SKILL);
const outDir = join(process.cwd(), "dist");
const out = join(outDir, `${SKILL}-skill.zip`);

/** Everything the archive is allowed to contain, relative to the skill dir. */
const ALLOWED = ["SKILL.md", "references/combinations.md"];

// ---------------------------------------------------------------- validation

const manifest = readFileSync(join(source, "SKILL.md"), "utf8");
const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(manifest);
if (!frontmatter) throw new Error("SKILL.md has no frontmatter");

const name = /^name:\s*(.+)$/m.exec(frontmatter[1])?.[1]?.trim();
if (name !== SKILL) {
  throw new Error(`frontmatter name "${name}" does not match directory "${SKILL}"`);
}
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) {
  throw new Error(`name "${name}" is not lowercase-hyphenated`);
}

const description = /^description:\s*(.+)$/m.exec(frontmatter[1])?.[1]?.trim() ?? "";
if (!description) throw new Error("description is required");
if (description.length > 1024) {
  throw new Error(`description is ${description.length} chars, limit is 1024`);
}

// ------------------------------------------------------------- zip writer

const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let index = 0; index < 256; index++) {
    let value = index;
    for (let bit = 0; bit < 8; bit++) {
      value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
    }
    table[index] = value;
  }
  return table;
})();

function crc32(buffer) {
  let crc = 0xffffffff;
  for (let index = 0; index < buffer.length; index++) {
    crc = CRC_TABLE[(crc ^ buffer[index]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function dosTime(year, month, day, hour, minute, second) {
  const time = (hour << 11) | (minute << 5) | Math.floor(second / 2);
  const date = ((year - 1980) << 9) | (month << 5) | day;
  return { time, date };
}

function buildZip(entries) {
  const now = new Date();
  const { time, date } = dosTime(
    now.getFullYear(),
    now.getMonth() + 1,
    now.getDate(),
    now.getHours(),
    now.getMinutes(),
    now.getSeconds(),
  );

  const locals = [];
  const centrals = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = Buffer.from(entry.name, "utf8");
    const data = entry.data;
    const checksum = crc32(data);

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); // signature
    local.writeUInt16LE(20, 4); // version needed
    local.writeUInt16LE(0x0800, 6); // UTF-8 filename flag
    local.writeUInt16LE(0, 8); // method: store
    local.writeUInt16LE(time, 10);
    local.writeUInt16LE(date, 12);
    local.writeUInt32LE(checksum, 14);
    local.writeUInt32LE(data.length, 18); // compressed == uncompressed
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBytes.length, 26);
    local.writeUInt16LE(0, 28); // no extra field

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4); // version made by
    central.writeUInt16LE(20, 6); // version needed
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(0, 10);
    central.writeUInt16LE(time, 12);
    central.writeUInt16LE(date, 14);
    central.writeUInt32LE(checksum, 16);
    central.writeUInt32LE(data.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(nameBytes.length, 28);
    central.writeUInt16LE(0, 30); // extra
    central.writeUInt16LE(0, 32); // comment
    central.writeUInt16LE(0, 34); // disk
    central.writeUInt16LE(0, 36); // internal attrs
    central.writeUInt32LE(0, 38); // external attrs
    central.writeUInt32LE(offset, 42);

    locals.push(local, nameBytes, data);
    centrals.push(central, nameBytes);
    offset += local.length + nameBytes.length + data.length;
  }

  const centralBuffer = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(centralBuffer.length, 12);
  end.writeUInt32LE(offset, 16);
  end.writeUInt16LE(0, 20);

  return Buffer.concat([...locals, centralBuffer, end]);
}

// ------------------------------------------------------------------ package

const entries = [];
for (const entry of ALLOWED) {
  const path = join(source, entry);
  entries.push({ name: entry.replace(/\\/g, "/"), data: readFileSync(path) });
}

mkdirSync(outDir, { recursive: true });
rmSync(out, { force: true });
writeFileSync(out, buildZip(entries));

console.log(`packaged ${relative(process.cwd(), out)} (${(statSync(out).size / 1024).toFixed(1)} KB)`);
console.log(`root entries: ${entries.map((entry) => entry.name).join(", ")}`);
console.log(`name: ${name} | description: ${description.length} chars`);
