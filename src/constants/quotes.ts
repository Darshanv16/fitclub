export const MOTIVATION_QUOTES = [
  'No excuses. Just results.',
  'Push harder than yesterday.',
  'Discipline beats motivation.',
  'Your only limit is you.',
  'Earn your rest.',
  'Stronger every rep.',
] as const;

export function quoteForDay(seed: number): string {
  const idx = Math.abs(seed) % MOTIVATION_QUOTES.length;
  return MOTIVATION_QUOTES[idx];
}
