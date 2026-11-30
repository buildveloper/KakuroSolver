import type { Cell, Grid } from "./types";

interface PackedCell {
  k: 0 | 1;
  a?: number;
  d?: number;
}

interface Packed {
  w: number;
  h: number;
  c: PackedCell[];
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  const base64 =
    typeof btoa === "function"
      ? btoa(binary)
      : Buffer.from(binary, "binary").toString("base64");
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(input: string): string {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary =
    typeof atob === "function"
      ? atob(padded)
      : Buffer.from(padded, "base64").toString("binary");
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export function encodeGrid(grid: Grid): string {
  const packed: Packed = {
    w: grid.width,
    h: grid.height,
    c: grid.cells.map((cell) => {
      const out: PackedCell = { k: cell.kind === "black" ? 1 : 0 };
      if (cell.kind === "black") {
        if (cell.across != null && cell.across > 0) out.a = cell.across;
        if (cell.down != null && cell.down > 0) out.d = cell.down;
      }
      return out;
    }),
  };
  return toBase64Url(JSON.stringify(packed));
}

export function decodeGrid(code: string): Grid | null {
  try {
    const parsed = JSON.parse(fromBase64Url(code)) as Packed;
    if (typeof parsed.w !== "number" || typeof parsed.h !== "number") return null;
    if (parsed.w < 3 || parsed.w > 21 || parsed.h < 3 || parsed.h > 21) return null;
    if (!Array.isArray(parsed.c) || parsed.c.length !== parsed.w * parsed.h) return null;

    const cells: Cell[] = parsed.c.map((c) => ({
      kind: c.k === 1 ? "black" : "white",
      across: c.a ?? null,
      down: c.d ?? null,
      value: null,
    }));

    return { width: parsed.w, height: parsed.h, cells };
  } catch {
    return null;
  }
}

export function sharePath(grid: Grid, localePrefix = ""): string {
  return `${localePrefix}/puzzle/${encodeGrid(grid)}`;
}
