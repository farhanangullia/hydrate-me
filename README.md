# Hydrate Me

A small water-tracking app for iPhone, Android and the web. Log what you drink with one tap, watch the glass fill, and get a nudge when it has been a while.

Live web build: https://hydrate-me.expo.app/

## What it does

- Tap a quick-add button to log a drink. The glass on the Today screen fills as you go.
- Every sip is listed with its time. Remove one if you tapped by mistake, or clear the day.
- The log resets automatically at midnight.
- Reminders fire on a timer you choose (30 minutes to 2 hours), only inside your waking hours. Logging a sip restarts the timer, so the next nudge is always measured from your last drink.
- The last seven days show as a row of small glasses, with a streak count for consecutive days at goal.
- Set a daily goal from presets or in 100 ml steps, and customise up to five quick-add amounts.
- Light and dark appearance follow the system setting.

Reminders need the native app. The web build tracks intake but cannot schedule notifications.

## Stack

Expo SDK 53, expo-router, React Native 0.79, react-native-svg for the glass, react-native-reanimated for the water, AsyncStorage for persistence, expo-notifications for reminders.

## Development

```bash
npm install
npx expo start
```

Then press `i` for the iOS simulator, `a` for Android, or `w` for the browser.

Demo mode fills the app with sample data and a fixed clock for screenshots:

```bash
EXPO_PUBLIC_DEMO=1 npx expo start
```

Useful checks:

```bash
npx tsc --noEmit
npx expo lint
```

## Project layout

```
app/            expo-router screens (Today, Settings)
components/     UI kit: Sticker, StickerButton, Chip, Stepper, Vessel, TabBar, Intro
context/        HydrationProvider, the single source of truth for settings and today's log
lib/            storage (with migration from 1.x), notifications, reminder schedule, history, formatting
scripts/        App Store screenshot composer (see scripts/store-screenshots/README.md)
store/          raw captures and rendered App Store screenshots
theme/          colour tokens, fonts, radii
```

## Building with Xcode 26

App Store submissions must be built with the iOS 26 SDK. Two things make that work on Expo SDK 53:

- `eas.json` sets `ios.image` to `latest` so EAS Build uses Xcode 26 instead of the SDK 53 default (Xcode 16.4).
- `plugins/withFmtConstevalFix.js` patches the vendored `fmt` header during pod install, because Apple clang 21 (Xcode 26.4+) rejects fmt 11's consteval checks. Drop the plugin once the project moves to a React Native release with fmt 12.1 or newer.

## Releasing

Version 2.0.0 is set in `app.json` and `package.json`. The runtime version policy is `appVersion`, so a new store build is required for each version bump.

```bash
eas build --platform ios --profile production
eas submit --platform ios
```
