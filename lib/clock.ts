export const DEMO = process.env.EXPO_PUBLIC_DEMO === '1';

export function now(): Date {
  const d = new Date();
  if (DEMO) d.setHours(9, 41, 0, 0);
  return d;
}
