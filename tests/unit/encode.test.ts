import { describe, expect, it } from "vitest";
import { decodeGrid, encodeGrid } from "../../src/lib/kakuro/encode";
import { defaultGrid } from "../../src/lib/kakuro/defaultGrid";
import { cloneGrid } from "../../src/lib/kakuro/grid";

describe("share codec", () => {
  it("round-trips a real grid", () => {
    const code = encodeGrid(defaultGrid);
    const decoded = decodeGrid(code);
    expect(decoded).not.toBeNull();
    if (!decoded) return;

    expect(decoded.width).toBe(defaultGrid.width);
    expect(decoded.height).toBe(defaultGrid.height);
    expect(decoded.cells).toHaveLength(defaultGrid.cells.length);

    for (let i = 0; i < defaultGrid.cells.length; i++) {
      expect(decoded.cells[i].kind).toBe(defaultGrid.cells[i].kind);
      if (defaultGrid.cells[i].kind === "black") {
        expect(decoded.cells[i].across ?? null).toBe(defaultGrid.cells[i].across ?? null);
        expect(decoded.cells[i].down ?? null).toBe(defaultGrid.cells[i].down ?? null);
      }
    }
  });

  it("drops entered digits when sharing", () => {
    const withDigits = cloneGrid(defaultGrid);
    for (const cell of withDigits.cells) {
      if (cell.kind === "white") cell.value = 5;
    }
    const decoded = decodeGrid(encodeGrid(withDigits));
    expect(decoded).not.toBeNull();
    if (decoded) {
      expect(decoded.cells.every((cell) => cell.kind === "black" || cell.value === null)).toBe(
        true,
      );
    }
  });

  it("produces a URL-safe string", () => {
    const code = encodeGrid(defaultGrid);
    expect(code).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("rejects malformed codes", () => {
    expect(decodeGrid("not-a-valid-code")).toBeNull();
    expect(decodeGrid("")).toBeNull();
    expect(decodeGrid("eyJ3IjoxMDAs" )).toBeNull();
  });

  it("rejects out-of-range dimensions", () => {
    const payload = btoa(JSON.stringify({ w: 40, h: 40, c: [] }))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
    expect(decodeGrid(payload)).toBeNull();
  });

  it("rejects a cell count that does not match the dimensions", () => {
    const payload = btoa(JSON.stringify({ w: 5, h: 5, c: [{ k: 0 }] }))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
    expect(decodeGrid(payload)).toBeNull();
  });
});
