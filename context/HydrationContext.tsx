import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';

import {
  cancelReminders,
  hasPermission,
  remindersSupported,
  requestPermission,
  scheduleReminders,
} from '@/lib/notifications';
import { DEMO, now } from '@/lib/clock';
import { lastDays, prune, streakLength, type DayStat, type History } from '@/lib/history';
import {
  DEFAULT_SETTINGS,
  emptyLog,
  forToday,
  loadState,
  newId,
  persistHistory,
  persistLog,
  persistSettings,
  type DayLog,
  type Settings,
  type Sip,
} from '@/lib/storage';

export type ReminderStatus = 'unsupported' | 'off' | 'blocked' | 'failed' | 'pending' | 'on';

interface HydrationValue {
  ready: boolean;
  settings: Settings;
  sips: Sip[];
  total: number;
  progress: number;
  goalMet: boolean;
  lastSipAt: Date | null;
  reminderAnchor: Date | null;
  reminderStatus: ReminderStatus;
  week: DayStat[];
  streak: number;
  addSip: (amount: number) => void;
  removeSip: (id: string) => void;
  clearToday: () => void;
  updateSettings: (patch: Partial<Settings>) => void;
  setRemindersEnabled: (enabled: boolean) => Promise<boolean>;
  resetSettings: () => void;
}

const HydrationContext = createContext<HydrationValue | null>(null);

type ReminderState =
  | { kind: 'idle' }
  | { kind: 'off' }
  | { kind: 'blocked' }
  | { kind: 'failed' }
  | { kind: 'on'; anchor: Date };

export function HydrationProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [log, setLog] = useState<DayLog>(emptyLog);
  const [history, setHistory] = useState<History>({});
  const [reminder, setReminder] = useState<ReminderState>({ kind: 'idle' });
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  useEffect(() => {
    loadState()
      .then(({ settings: s, log: l, history: h }) => {
        setSettings(s);
        setLog(l);
        setHistory(h);
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) persistSettings(settings);
  }, [ready, settings]);

  useEffect(() => {
    if (ready) persistLog(log);
  }, [ready, log]);

  useEffect(() => {
    if (!ready) return;
    const total = log.sips.reduce((sum, s) => sum + s.amount, 0);
    setHistory((h) => {
      const current = h[log.day];
      if (current && current.total === total && current.goal === settings.dailyGoal) return h;
      return { ...prune(h, now()), [log.day]: { total, goal: settings.dailyGoal } };
    });
  }, [ready, log, settings.dailyGoal]);

  useEffect(() => {
    if (ready) persistHistory(history);
  }, [ready, history]);

  const syncReminders = useCallback((s: Settings) => {
    const run = queue.current.then(async () => {
      if (!remindersSupported) return;
      if (DEMO) {
        const demo = await import('@/lib/demo');
        setReminder(s.remindersEnabled ? { kind: 'on', anchor: demo.demoAnchor() } : { kind: 'off' });
        return;
      }
      if (!s.remindersEnabled) {
        await cancelReminders();
        setReminder({ kind: 'off' });
        return;
      }
      if (!(await hasPermission())) {
        await cancelReminders();
        setReminder({ kind: 'blocked' });
        return;
      }
      const anchor = await scheduleReminders(s.reminderInterval, { wakeStart: s.wakeStart, wakeEnd: s.wakeEnd });
      setReminder(anchor ? { kind: 'on', anchor } : { kind: 'failed' });
    });
    queue.current = run.catch(() => {});
    return run;
  }, []);

  useEffect(() => {
    if (!ready || !remindersSupported) return;
    let cancelled = false;
    (async () => {
      if (settings.remindersEnabled && !DEMO) await requestPermission();
      if (!cancelled) syncReminders(settingsRef.current);
    })();
    return () => {
      cancelled = true;
    };
  }, [ready, settings.remindersEnabled, settings.reminderInterval, settings.wakeStart, settings.wakeEnd, syncReminders]);

  const rollover = useCallback(() => setLog(forToday), []);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      rollover();
      if (!remindersSupported || !settingsRef.current.remindersEnabled) return;
      hasPermission().then((ok) => {
        setReminder((current) => {
          const wasBlocked = current.kind === 'blocked';
          if (ok === wasBlocked) syncReminders(settingsRef.current);
          return current;
        });
      });
    });
    const tick = setInterval(rollover, 60_000);
    return () => {
      sub.remove();
      clearInterval(tick);
    };
  }, [rollover, syncReminders]);

  const addSip = useCallback(
    (amount: number) => {
      const sip: Sip = { id: newId(), amount, at: new Date().toISOString() };
      setLog((current) => {
        const today = forToday(current);
        return { ...today, sips: [sip, ...today.sips] };
      });
      if (settingsRef.current.remindersEnabled) syncReminders(settingsRef.current);
    },
    [syncReminders],
  );

  const removeSip = useCallback((id: string) => {
    setLog((current) => {
      const today = forToday(current);
      return { ...today, sips: today.sips.filter((s) => s.id !== id) };
    });
  }, []);

  const clearToday = useCallback(() => setLog(emptyLog()), []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((s) => ({ ...s, ...patch }));
  }, []);

  const setRemindersEnabled = useCallback(async (enabled: boolean) => {
    if (enabled && !(await requestPermission())) {
      setReminder({ kind: 'blocked' });
      return false;
    }
    setSettings((s) => ({ ...s, remindersEnabled: enabled }));
    return true;
  }, []);

  const resetSettings = useCallback(() => {
    setSettings({ ...DEFAULT_SETTINGS, quickAmounts: [...DEFAULT_SETTINGS.quickAmounts] });
  }, []);

  const value = useMemo<HydrationValue>(() => {
    const total = log.sips.reduce((sum, s) => sum + s.amount, 0);
    const today = now();
    let reminderStatus: ReminderStatus;
    if (!remindersSupported) reminderStatus = 'unsupported';
    else if (!settings.remindersEnabled) reminderStatus = 'off';
    else if (reminder.kind === 'idle') reminderStatus = 'pending';
    else reminderStatus = reminder.kind;

    return {
      ready,
      settings,
      sips: log.sips,
      total,
      progress: Math.min(1, total / settings.dailyGoal),
      goalMet: total >= settings.dailyGoal,
      lastSipAt: log.sips.length ? new Date(log.sips[0].at) : null,
      reminderAnchor: reminder.kind === 'on' ? reminder.anchor : null,
      reminderStatus,
      week: lastDays(history, 7, today),
      streak: streakLength(history, today),
      addSip,
      removeSip,
      clearToday,
      updateSettings,
      setRemindersEnabled,
      resetSettings,
    };
  }, [ready, settings, log, history, reminder, addSip, removeSip, clearToday, updateSettings, setRemindersEnabled, resetSettings]);

  return <HydrationContext.Provider value={value}>{children}</HydrationContext.Provider>;
}

export function useHydration(): HydrationValue {
  const ctx = useContext(HydrationContext);
  if (!ctx) throw new Error('useHydration must be used inside HydrationProvider');
  return ctx;
}
