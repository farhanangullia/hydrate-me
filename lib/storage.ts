import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEMO } from './clock';
import { dayKey } from './format';
import type { History } from './history';

export interface Settings {
  dailyGoal: number;
  reminderInterval: number;
  remindersEnabled: boolean;
  quickAmounts: number[];
  wakeStart: number;
  wakeEnd: number;
}

export interface Sip {
  id: string;
  amount: number;
  at: string;
}

export interface DayLog {
  day: string;
  sips: Sip[];
}

export const DEFAULT_SETTINGS: Settings = {
  dailyGoal: 2000,
  reminderInterval: 60,
  remindersEnabled: true,
  quickAmounts: [250, 500, 1000],
  wakeStart: 8,
  wakeEnd: 22,
};

export const GOAL_RANGE = { min: 500, max: 6000, step: 100 };
export const AMOUNT_RANGE = { min: 50, max: 2000, step: 50 };
export const MAX_QUICK_AMOUNTS = 5;

const KEYS = {
  settings: 'hm.settings.v2',
  log: 'hm.log.v2',
  history: 'hm.history.v2',
  legacySettings: 'hydrationSettings',
  legacyData: 'hydrationData',
};

export function emptyLog(): DayLog {
  return { day: dayKey(), sips: [] };
}

export function forToday(log: DayLog): DayLog {
  return log.day === dayKey() && Array.isArray(log.sips) ? log : emptyLog();
}

export function newId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function sanitizeSettings(raw: unknown): Settings {
  const r = (raw ?? {}) as Partial<Record<keyof Settings, unknown>>;
  const amounts = Array.isArray(r.quickAmounts)
    ? r.quickAmounts
        .filter((n): n is number => typeof n === 'number' && Number.isFinite(n) && n > 0)
        .map((n) => clamp(Math.round(n), AMOUNT_RANGE.min, AMOUNT_RANGE.max))
        .slice(0, MAX_QUICK_AMOUNTS)
    : [];
  const wakeStart = typeof r.wakeStart === 'number' ? clamp(Math.round(r.wakeStart), 0, 23) : DEFAULT_SETTINGS.wakeStart;
  const wakeEnd = typeof r.wakeEnd === 'number' ? clamp(Math.round(r.wakeEnd), 1, 24) : DEFAULT_SETTINGS.wakeEnd;
  const windowOk = wakeStart < wakeEnd;
  return {
    wakeStart: windowOk ? wakeStart : DEFAULT_SETTINGS.wakeStart,
    wakeEnd: windowOk ? wakeEnd : DEFAULT_SETTINGS.wakeEnd,
    dailyGoal: typeof r.dailyGoal === 'number' ? clamp(r.dailyGoal, GOAL_RANGE.min, GOAL_RANGE.max) : DEFAULT_SETTINGS.dailyGoal,
    reminderInterval: typeof r.reminderInterval === 'number' && r.reminderInterval >= 15 ? r.reminderInterval : DEFAULT_SETTINGS.reminderInterval,
    remindersEnabled: typeof r.remindersEnabled === 'boolean' ? r.remindersEnabled : DEFAULT_SETTINGS.remindersEnabled,
    quickAmounts: amounts.length ? amounts : [...DEFAULT_SETTINGS.quickAmounts],
  };
}

async function readJson<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

async function migrateFromV1(): Promise<{ settings: Settings; log: DayLog } | null> {
  const legacySettings = await readJson<{
    dailyGoal?: number;
    reminderInterval?: number;
    isReminderEnabled?: boolean;
    customAmounts?: number[];
  }>(KEYS.legacySettings);
  const legacyData = await readJson<{ totalIntake?: number; lastDrink?: string }>(KEYS.legacyData);
  if (!legacySettings && !legacyData) return null;

  const settings = sanitizeSettings({
    dailyGoal: legacySettings?.dailyGoal,
    reminderInterval: legacySettings?.reminderInterval,
    remindersEnabled: legacySettings?.isReminderEnabled,
    quickAmounts: legacySettings?.customAmounts,
  });

  const log = emptyLog();
  const lastDrink = legacyData?.lastDrink ? new Date(legacyData.lastDrink) : null;
  const total = legacyData?.totalIntake ?? 0;
  if (lastDrink && !Number.isNaN(lastDrink.getTime()) && dayKey(lastDrink) === log.day && total > 0) {
    log.sips.push({ id: newId(), amount: total, at: lastDrink.toISOString() });
  }

  await AsyncStorage.multiSet([
    [KEYS.settings, JSON.stringify(settings)],
    [KEYS.log, JSON.stringify(log)],
  ]);
  await AsyncStorage.multiRemove([KEYS.legacySettings, KEYS.legacyData]);
  return { settings, log };
}

export interface AppState {
  settings: Settings;
  log: DayLog;
  history: History;
}

function sanitizeHistory(raw: unknown): History {
  if (!raw || typeof raw !== 'object') return {};
  const out: History = {};
  for (const [day, entry] of Object.entries(raw as Record<string, unknown>)) {
    const e = entry as { total?: unknown; goal?: unknown };
    if (typeof e?.total === 'number' && typeof e?.goal === 'number') out[day] = { total: e.total, goal: e.goal };
  }
  return out;
}

export async function loadState(): Promise<AppState> {
  if (DEMO) {
    const demo = await import('./demo');
    return { settings: demo.demoSettings, log: demo.demoLog(), history: demo.demoHistory() };
  }

  const [storedSettings, storedLog, storedHistory] = await Promise.all([
    readJson<Settings>(KEYS.settings),
    readJson<DayLog>(KEYS.log),
    readJson<History>(KEYS.history),
  ]);

  if (!storedSettings && !storedLog) {
    const migrated = await migrateFromV1();
    if (migrated) return { ...migrated, history: {} };
  }

  return {
    settings: sanitizeSettings(storedSettings),
    log: storedLog ? forToday(storedLog) : emptyLog(),
    history: sanitizeHistory(storedHistory),
  };
}

export function persistHistory(history: History) {
  if (DEMO) return Promise.resolve();
  return AsyncStorage.setItem(KEYS.history, JSON.stringify(history)).catch(() => {});
}

export function persistSettings(settings: Settings) {
  if (DEMO) return Promise.resolve();
  return AsyncStorage.setItem(KEYS.settings, JSON.stringify(settings)).catch(() => {});
}

export function persistLog(log: DayLog) {
  if (DEMO) return Promise.resolve();
  return AsyncStorage.setItem(KEYS.log, JSON.stringify(log)).catch(() => {});
}
