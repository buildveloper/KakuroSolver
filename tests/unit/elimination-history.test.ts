import { describe, expect, it } from "vitest";
import {
  MAX_HISTORY,
  commitEliminations,
  emptyHistory,
  resetAllEliminations,
  resetRunEliminations,
  toggleEliminatedDigit,
  undoEliminations,
  type EliminationMap,
} from "@/lib/kakuro/eliminations";

const mapOf = (entries: Record<string, number[]>): EliminationMap => entries;

describe("emptyHistory", () => {
  it("starts with no marks and nothing to undo", () => {
    expect(emptyHistory()).toEqual({ present: {}, past: [] });
  });
});

describe("commitEliminations", () => {
  it("records the previous map and makes the next one present", () => {
    const first = commitEliminations(emptyHistory(), mapOf({ a: [3] }));
    expect(first.present).toEqual({ a: [3] });
    expect(first.past).toEqual([{}]);

    const second = commitEliminations(first, mapOf({ a: [1, 3] }));
    expect(second.present).toEqual({ a: [1, 3] });
    expect(second.past).toEqual([{}, { a: [3] }]);
  });

  it("ignores a change that leaves the map identical", () => {
    const history = commitEliminations(emptyHistory(), mapOf({ a: [1, 3] }));
    const same = commitEliminations(history, mapOf({ a: [1, 3] }));
    expect(same).toBe(history);
  });

  it("treats a different digit order as a change", () => {
    const history = commitEliminations(emptyHistory(), mapOf({ a: [1, 3] }));
    const reordered = commitEliminations(history, mapOf({ a: [3, 1] }));
    expect(reordered).not.toBe(history);
  });

  it("caps the history at MAX_HISTORY entries", () => {
    let history = emptyHistory();
    for (let step = 1; step <= MAX_HISTORY + 10; step++) {
      history = commitEliminations(history, mapOf({ a: [step] }));
    }
    expect(history.past).toHaveLength(MAX_HISTORY);
    expect(history.present).toEqual({ a: [MAX_HISTORY + 10] });
  });
});

describe("undoEliminations", () => {
  it("restores the previous map", () => {
    const history = commitEliminations(emptyHistory(), mapOf({ a: [7] }));
    const undone = undoEliminations(history);

    expect(undone.present).toEqual({});
    expect(undone.past).toEqual([]);
  });

  it("is a no-op when there is nothing to undo", () => {
    const history = emptyHistory();
    expect(undoEliminations(history)).toBe(history);
  });

  it("undoes a removal in order across several marks", () => {
    let history = emptyHistory();
    history = commitEliminations(history, toggleEliminatedDigit(history.present, "a", 1));
    history = commitEliminations(history, toggleEliminatedDigit(history.present, "a", 2));
    history = commitEliminations(history, toggleEliminatedDigit(history.present, "b", 3));

    history = undoEliminations(history);
    expect(history.present).toEqual({ a: [1, 2] });
    history = undoEliminations(history);
    expect(history.present).toEqual({ a: [1] });
    history = undoEliminations(history);
    expect(history.present).toEqual({});
  });

  it("makes a reset undoable", () => {
    const history = commitEliminations(
      emptyHistory(),
      mapOf({ a: [1], b: [2, 3] }),
    );
    const afterReset = commitEliminations(
      history,
      resetAllEliminations(),
    );
    expect(afterReset.present).toEqual({});

    const undone = undoEliminations(afterReset);
    expect(undone.present).toEqual({ a: [1], b: [2, 3] });
  });

  it("makes a per-clue reset undoable without touching other clues", () => {
    const history = commitEliminations(
      emptyHistory(),
      mapOf({ a: [1], b: [2] }),
    );
    const afterReset = commitEliminations(
      history,
      resetRunEliminations(history.present, "a"),
    );
    expect(afterReset.present).toEqual({ b: [2] });

    expect(undoEliminations(afterReset).present).toEqual({ a: [1], b: [2] });
  });
});
