import { describe, expect, it } from "vitest";
import { supportingBodiesA } from "@content/articles/bodies/supporting-a";
import { combinationsForLength } from "@/lib/kakuro/combinations";

function parsePairTable(body: string, heading: string): Map<number, number> {
  const start = body.indexOf(heading);
  expect(start, `${heading} heading`).toBeGreaterThanOrEqual(0);
  const section = body.slice(start);
  const tableEnd = section.indexOf("\n\n", section.indexOf("|-------"));
  const table = section.slice(0, tableEnd === -1 ? undefined : tableEnd);
  const counts = new Map<number, number>();

  for (const line of table.split("\n")) {
    if (!line.startsWith("|")) continue;
    const cells = line
      .split("|")
      .slice(1, -1)
      .map((cell) => cell.trim());
    if (cells.length !== 4 || cells[0] === "Total" || cells[0].startsWith("---")) continue;
    for (const offset of [0, 2]) {
      if (cells[offset] === "") continue;
      const total = Number(cells[offset]);
      const count = Number(cells[offset + 1]);
      if (Number.isInteger(total) && Number.isInteger(count)) counts.set(total, count);
    }
  }
  return counts;
}

describe("combination article tables", () => {
  const fourBody = supportingBodiesA["four-cell-combinations"];
  const fiveBody = supportingBodiesA["five-cell-combinations"];

  it("matches the four-cell table to the brute-forced library", () => {
    const counts = parsePairTable(fourBody, "## The four-cell table");
    const expected = combinationsForLength(4);
    expect(counts.size).toBe(expected.length);
    for (const item of expected) {
      expect(counts.get(item.sum), `4-cell sum ${item.sum}`).toBe(item.count);
    }
    expect([...counts.values()].reduce((sum, count) => sum + count, 0)).toBe(126);
  });

  it("matches the five-cell table to the brute-forced library", () => {
    const counts = parsePairTable(fiveBody, "## The five-cell table");
    const expected = combinationsForLength(5);
    expect(counts.size).toBe(expected.length);
    for (const item of expected) {
      expect(counts.get(item.sum), `5-cell sum ${item.sum}`).toBe(item.count);
    }
    expect([...counts.values()].reduce((sum, count) => sum + count, 0)).toBe(126);
  });

  it("states the correct peaks", () => {
    expect(fourBody).toContain("The peak sits at 20 with twelve combinations");
    expect(fiveBody).toContain("peak of twelve at 25");
  });
});
