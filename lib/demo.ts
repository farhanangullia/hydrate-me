import { dayKey } from './format';
import type { History } from './history';
import { newId, type DayLog, type Settings } from './storage';

function at(hour: number, minute: number, dayOffset = 0): Date {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, minute, 0, 0);
  return d;
}

export const demoSettings: Settings = {
  dailyGoal: 2000,
  reminderInterval: 60,
  remindersEnabled: true,
  quickAmounts: [250, 500, 1000],
  wakeStart: 8,
  wakeEnd: 22,
};

export function demoLog(): DayLog {
  return {
    day: dayKey(),
    sips: [
      { id: newId(), amount: 250, at: at(9, 20).toISOString() },
      { id: newId(), amount: 500, at: at(8, 5).toISOString() },
      { id: newId(), amount: 500, at: at(7, 15).toISOString() },
    ],
  };
}

export function demoHistory(): History {
  const totals = [2100, 1150, 2000, 2250, 2050, 2400, 1250];
  const out: History = {};
  totals.forEach((total, i) => {
    out[dayKey(at(12, 0, i - 6))] = { total, goal: 2000 };
  });
  return out;
}

export const demoAnchor = () => at(9, 20);
