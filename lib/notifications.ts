import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { reminderTimes, type WakeWindow } from './schedule';

const CHANNEL = 'sip-reminders';

const LINES = [
  'Your glass has been empty a while. Fix that.',
  'A quick sip now beats a headache later.',
  'Little and often. Go on.',
  'Water break. You have earned it.',
  'Top up. Your future self says thanks.',
];

export const remindersSupported = Platform.OS !== 'web';

let configured = false;

export function configureNotifications() {
  if (configured || !remindersSupported) return;
  configured = true;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Sip reminders',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 200, 150, 200],
      lightColor: '#E58072',
      sound: 'default',
    }).catch(() => {});
  }
}

export async function hasPermission(): Promise<boolean> {
  if (!remindersSupported) return false;
  const { status } = await Notifications.getPermissionsAsync();
  return status === 'granted';
}

export async function requestPermission(): Promise<boolean> {
  if (!remindersSupported) return false;
  if (await hasPermission()) return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleReminders(intervalMinutes: number, window: WakeWindow): Promise<Date | null> {
  if (!remindersSupported) return null;
  try {
    configureNotifications();
    await Notifications.cancelAllScheduledNotificationsAsync();
    const anchor = new Date();
    const times = reminderTimes(anchor, intervalMinutes, window);
    await Promise.all(
      times.map((date) =>
        Notifications.scheduleNotificationAsync({
          content: {
            title: 'Time for a sip',
            body: LINES[Math.floor(Math.random() * LINES.length)],
            sound: true,
            ...(Platform.OS === 'android' ? { color: '#E58072' } : {}),
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date,
            ...(Platform.OS === 'android' ? { channelId: CHANNEL } : {}),
          },
        }),
      ),
    );
    return anchor;
  } catch {
    return null;
  }
}

export async function cancelReminders() {
  if (!remindersSupported) return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {}
}
