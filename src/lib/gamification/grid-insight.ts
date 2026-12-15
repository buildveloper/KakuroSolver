import type { Grid } from "../kakuro/types";
import { decodeGrid } from "../kakuro/encode";

export interface GridInsight {
  playableCells: number;
  signature: string;
}

function fnv1a(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

/**
 * Builds a stable fingerprint from the puzzle shape and clues only. Entered
 * digits on white cells are deliberately ignored, so re-solving the same custom
 * grid cannot claim the world award twice.
 */
export function inspectGrid(grid: Grid): GridInsight {
  let playableCells = 0;
  const parts: string[] = [`${grid.width}x${grid.height}`];

  for (const cell of grid.cells) {
    if (cell.kind === "white") {
      playableCells += 1;
      parts.push("w");
    } else {
      parts.push(`b${cell.across ?? 0},${cell.down ?? 0}`);
    }
  }

  return {
    playableCells,
    signature: `g1-${fnv1a(parts.join("|"))}`,
  };
}

export function inspectEncodedGrid(encoded: string): GridInsight | null {
  if (typeof encoded !== "string" || encoded.length === 0) return null;
  const grid = decodeGrid(encoded);
  if (!grid) return null;
  return inspectGrid(grid);
}
