import { describe, expect, it } from "vitest";
import {
  combinationsForLength,
  combinationMasks,
  digitsInEveryCombination,
  digitsInNoCombination,
  isValidSum,
  maskToDigits,
  maxSum,
  minSum,
  uniqueCombination,
} from "../../src/lib/kakuro/combinations";

describe("combinations", () => {
  it("computes two-cell sums", () => {
    expect(combinationMasks(2, 3)).toEqual([0b011]);
    expect(maskToDigits(combinationMasks(2, 3)[0])).toEqual([1, 2]);
    expect(combinationMasks(2, 17)).toHaveLength(1);
    expect(maskToDigits(combinationMasks(2, 17)[0])).toEqual([8, 9]);
  });

  it("knows min and max sums", () => {
    expect(minSum(2)).toBe(3);
    expect(maxSum(2)).toBe(17);
    expect(minSum(3)).toBe(6);
    expect(maxSum(3)).toBe(24);
    expect(minSum(9)).toBe(45);
    expect(maxSum(9)).toBe(45);
  });

  it("counts combinations per sum", () => {
    expect(combinationMasks(2, 10)).toHaveLength(4);
    expect(combinationMasks(3, 7)).toHaveLength(1);
    expect(combinationMasks(4, 10)).toHaveLength(1);
    expect(combinationMasks(9, 45)).toHaveLength(1);
  });

  it("rejects impossible sums", () => {
    expect(isValidSum(2, 2)).toBe(false);
    expect(isValidSum(2, 18)).toBe(false);
    expect(isValidSum(10, 20)).toBe(false);
    expect(isValidSum(1, 5)).toBe(true);
    expect(combinationMasks(2, 18)).toHaveLength(0);
  });

  it("finds unique combinations", () => {
    expect(uniqueCombination(2, 3)).toEqual([1, 2]);
    expect(uniqueCombination(3, 6)).toEqual([1, 2, 3]);
    expect(uniqueCombination(2, 10)).toBeUndefined();
    expect(uniqueCombination(3, 7)).toEqual([1, 2, 4]);
  });

  it("finds digits common to every combination", () => {
    expect(digitsInEveryCombination(2, 4)).toEqual([1, 3]);
    expect(digitsInEveryCombination(2, 3)).toEqual([1, 2]);
    expect(digitsInEveryCombination(2, 10)).toEqual([]);
    expect(digitsInEveryCombination(9, 45)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it("finds digits excluded from every combination", () => {
    expect(digitsInNoCombination(2, 3)).toEqual([3, 4, 5, 6, 7, 8, 9]);
    expect(digitsInNoCombination(2, 4)).toEqual([2, 4, 5, 6, 7, 8, 9]);
    expect(digitsInNoCombination(2, 17)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(digitsInNoCombination(9, 45)).toEqual([]);
  });

  it("lists combinations sorted by sum", () => {
    const list = combinationsForLength(2);
    expect(list[0].sum).toBe(3);
    expect(list[list.length - 1].sum).toBe(17);
    for (let i = 1; i < list.length; i++) {
      expect(list[i].sum).toBeGreaterThan(list[i - 1].sum);
    }
  });

  it("has the expected total combination count", () => {
    let total = 0;
    for (let len = 1; len <= 9; len++) {
      total += combinationsForLength(len).reduce((acc, c) => acc + c.count, 0);
    }
    expect(total).toBe(511);
  });
});
