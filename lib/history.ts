import { dayKey } from './format';

export interface DayTotal {
  total: number;
  goal: number;
}

export type History = Record<string, DayTotal>;

export interface DayStat extends DayTotal {
  day: string;
  label: string;
  met: boolean;
  isToday: boolean;
}

export const HISTORY_DAYS = 90;

function shift(base: Date, days: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d;
}

export function lastDays(history: History, count: number, today: Date): DayStat[] {
  const out: DayStat[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const date = shift(today, -i);
    const day = dayKey(date);
    const entry = history[day] ?? { total: 0, goal: 0 };
    out.push({
      ...entry,
      day,
      label: date.toLocaleDateString([], { weekday: 'narrow' }),
      met: entry.goal > 0 && entry.total >= entry.goal,
      isToday: i === 0,
    });
  }
  return out;
}

export function streakLength(history: History, today: Date): number {
  const met = (d: Date) => {
    const e = history[dayKey(d)];
    return !!e && e.goal > 0 && e.total >= e.goal;
  };
  let offset = met(today) ? 0 : -1;
  let count = 0;
  while (met(shift(today, offset))) {
    count++;
    offset--;
  }
  return count;
}

export function prune(history: History, today: Date): History {
  const cutoff = dayKey(shift(today, -HISTORY_DAYS));
  const out: History = {};
  for (const [day, entry] of Object.entries(history)) {
    if (day >= cutoff) out[day] = entry;
  }
  return out;
}
