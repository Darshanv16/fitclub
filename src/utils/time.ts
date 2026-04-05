/** Local calendar date key YYYY-MM-DD */
export function formatDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Returns sleep duration in hours from "HH:mm" strings (wake can be next day). */
export function sleepDurationHours(sleepTime: string, wakeTime: string): number {
  const parse = (s: string) => {
    const [h, m] = s.split(':').map(Number);
    return h * 60 + m;
  };
  let sleepM = parse(sleepTime);
  let wakeM = parse(wakeTime);
  if (wakeM <= sleepM) wakeM += 24 * 60;
  return (wakeM - sleepM) / 60;
}

export function lastNDaysKeys(n: number): string[] {
  const out: string[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    out.push(formatDateKey(d));
  }
  return out;
}
