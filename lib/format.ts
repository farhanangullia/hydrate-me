import { now } from './clock';

export function formatMl(ml: number): string {
  if (ml >= 1000) {
    const decimals = ml % 1000 === 0 ? 0 : ml % 100 === 0 ? 1 : 2;
    return `${(ml / 1000).toFixed(decimals)} L`;
  }
  return `${ml} ml`;
}

export function formatCount(ml: number): string {
  return ml.toLocaleString();
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function formatInterval(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = minutes / 60;
  return Number.isInteger(hours) ? `${hours} h` : `${hours.toFixed(1)} h`;
}

export function formatHour(hour: number): string {
  return new Date(2000, 0, 1, hour % 24, 0).toLocaleTimeString([], { hour: 'numeric' });
}

export function dayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function shortDate(date = now()): string {
  return date.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });
}

export function greeting(date = now()): string {
  const h = date.getHours();
  if (h < 5) return 'Still up?';
  if (h < 12) return 'Morning.';
  if (h < 17) return 'Afternoon.';
  if (h < 21) return 'Evening.';
  return 'Late one.';
}
