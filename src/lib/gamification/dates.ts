export function utcDayKeyFromMs(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

export function previousUtcDayKey(dayKey: string): string {
  const [year, month, day] = dayKey.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

export function isConsecutiveUtcDays(previous: string | null | undefined, next: string): boolean {
  if (!previous) return false;
  return previousUtcDayKey(next) === previous;
}

export function isDailyStreakActive(
  lastDailyDateKey: string | null | undefined,
  currentDayKey: string,
): boolean {
  if (!lastDailyDateKey) return false;
  return (
    lastDailyDateKey === currentDayKey ||
    lastDailyDateKey === previousUtcDayKey(currentDayKey)
  );
}

export function activeDailyStreak(
  current: number,
  lastDailyDateKey: string | null | undefined,
  todayKey: string,
): number {
  if (current <= 0) return 0;
  return isDailyStreakActive(lastDailyDateKey, todayKey) ? current : 0;
}

export function nextDailyStreak(
  previous: string | null | undefined,
  lastDailyDateKey: string | null | undefined,
  current: number,
  dateKey: string,
): number {
  if (lastDailyDateKey === dateKey) return Math.max(1, current);
  if (previous && lastDailyDateKey && isConsecutiveUtcDays(lastDailyDateKey, dateKey)) {
    return current + 1;
  }
  return 1;
}
