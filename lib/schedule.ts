export interface WakeWindow {
  wakeStart: number;
  wakeEnd: number;
}

const MAX_SCHEDULED = 60;
const HORIZON_MS = 3 * 24 * 60 * 60 * 1000;

function hourOf(d: Date) {
  return d.getHours() + d.getMinutes() / 60;
}

export function inWindow(d: Date, w: WakeWindow): boolean {
  const h = hourOf(d);
  return h >= w.wakeStart && h < w.wakeEnd;
}

function windowStart(d: Date, w: WakeWindow, dayOffset: number): Date {
  const s = new Date(d);
  s.setDate(s.getDate() + dayOffset);
  s.setHours(w.wakeStart, 0, 0, 0);
  return s;
}

export function reminderTimes(anchor: Date, intervalMinutes: number, w: WakeWindow): Date[] {
  const step = Math.max(1, intervalMinutes) * 60_000;
  const horizon = anchor.getTime() + HORIZON_MS;
  const times: Date[] = [];
  let t = new Date(anchor.getTime());
  while (times.length < MAX_SCHEDULED) {
    t = new Date(t.getTime() + step);
    if (!inWindow(t, w)) t = windowStart(t, w, hourOf(t) < w.wakeStart ? 0 : 1);
    if (t.getTime() > horizon) break;
    times.push(t);
  }
  return times;
}

export function nextReminder(anchor: Date, intervalMinutes: number, w: WakeWindow, from: Date): Date | null {
  return reminderTimes(anchor, intervalMinutes, w).find((t) => t.getTime() > from.getTime()) ?? null;
}
