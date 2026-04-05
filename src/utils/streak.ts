import type { DailyLog } from '../types';

function addDaysKey(key: string, delta: number): string {
  const [y, m, d] = key.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + delta);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

/** Consecutive days ending today with logged activity. */
export function computeStreak(logs: Record<string, DailyLog | undefined>, todayKey: string): number {
  let streak = 0;
  let key = todayKey;
  while (true) {
    const log = logs[key];
    const active =
      log &&
      (log.steps > 0 || (Boolean(log.sleepTime) && Boolean(log.wakeTime)));
    if (active) {
      streak += 1;
      key = addDaysKey(key, -1);
    } else {
      break;
    }
  }
  return streak;
}
