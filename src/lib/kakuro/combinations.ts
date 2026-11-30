export interface CombinationInfo {
  length: number;
  sum: number;
  masks: number[];
  count: number;
  min: number;
  max: number;
}

const MAX_RUN = 9;

const byKey = new Map<string, CombinationInfo>();
const byLength = new Map<number, CombinationInfo[]>();

function digitsOf(mask: number): number[] {
  const digits: number[] = [];
  for (let d = 1; d <= 9; d++) {
    if (mask & (1 << (d - 1))) digits.push(d);
  }
  return digits;
}

function popcount(mask: number): number {
  let count = 0;
  let m = mask;
  while (m) {
    m &= m - 1;
    count++;
  }
  return count;
}

function sumOf(mask: number): number {
  let total = 0;
  for (let d = 1; d <= 9; d++) {
    if (mask & (1 << (d - 1))) total += d;
  }
  return total;
}

for (let mask = 0; mask < 1 << 9; mask++) {
  const length = popcount(mask);
  if (length < 1 || length > MAX_RUN) continue;
  const sum = sumOf(mask);
  const key = `${length}:${sum}`;
  let info = byKey.get(key);
  if (!info) {
    info = { length, sum, masks: [], count: 0, min: 0, max: 0 };
    byKey.set(key, info);
    const list = byLength.get(length) ?? [];
    list.push(info);
    byLength.set(length, list);
  }
  info.masks.push(mask);
  info.count = info.masks.length;
}

for (const list of byLength.values()) {
  for (const info of list) {
    const digits = digitsOf(info.masks[0]);
    info.min = digits[0];
    info.max = digits[digits.length - 1];
  }
}

export const MIN_RUN_LENGTH = 1;
export const MAX_RUN_LENGTH = MAX_RUN;

export function combinationMasks(length: number, sum: number): number[] {
  return byKey.get(`${length}:${sum}`)?.masks ?? [];
}

export function combinationInfo(length: number, sum: number): CombinationInfo | undefined {
  return byKey.get(`${length}:${sum}`);
}

export function combinationsForLength(length: number): CombinationInfo[] {
  if (!Number.isInteger(length) || length < 1 || length > MAX_RUN) return [];
  return [...(byLength.get(length) ?? [])].sort((a, b) => a.sum - b.sum);
}

export function allCombinations(): CombinationInfo[] {
  return [...byKey.values()];
}

export function maskToDigits(mask: number): number[] {
  return digitsOf(mask);
}

export function digitsToMask(digits: number[]): number {
  let mask = 0;
  for (const d of digits) {
    if (d < 1 || d > 9) throw new Error(`Digit out of range: ${d}`);
    mask |= 1 << (d - 1);
  }
  return mask;
}

export function maskHas(mask: number, digit: number): boolean {
  return (mask & (1 << (digit - 1))) !== 0;
}

export function maskCount(mask: number): number {
  return popcount(mask);
}

export function minSum(length: number): number {
  return (length * (length + 1)) / 2;
}

export function maxSum(length: number): number {
  let total = 0;
  for (let i = 0; i < length; i++) total += 9 - i;
  return total;
}

export function isValidSum(length: number, sum: number): boolean {
  if (!Number.isInteger(length) || !Number.isInteger(sum)) return false;
  if (length < 1 || length > MAX_RUN) return false;
  return sum >= minSum(length) && sum <= maxSum(length);
}

export function combinationsWithDigit(length: number, sum: number, digit: number): number[] {
  return combinationMasks(length, sum).filter((m) => maskHas(m, digit));
}

export function uniqueCombination(length: number, sum: number): number[] | undefined {
  const masks = combinationMasks(length, sum);
  return masks.length === 1 ? digitsOf(masks[0]) : undefined;
}

export function digitsInEveryCombination(length: number, sum: number): number[] {
  const masks = combinationMasks(length, sum);
  if (masks.length === 0) return [];
  let common = masks[0];
  for (const m of masks.slice(1)) common &= m;
  return digitsOf(common);
}

export function digitsInNoCombination(length: number, sum: number): number[] {
  const masks = combinationMasks(length, sum);
  if (masks.length === 0) return [];
  let union = 0;
  for (const m of masks) union |= m;
  const absent: number[] = [];
  for (let d = 1; d <= 9; d++) {
    if (!(union & (1 << (d - 1)))) absent.push(d);
  }
  return absent;
}
