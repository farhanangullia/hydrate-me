import Constants from 'expo-constants';
import { Pressable, StyleSheet, Switch, View } from 'react-native';

import { Chip } from '@/components/Chip';
import { CloseIcon, PlusIcon } from '@/components/icons';
import { RoundButton } from '@/components/RoundButton';
import { Screen } from '@/components/Screen';
import { Stepper } from '@/components/Stepper';
import { Sticker } from '@/components/Sticker';
import { StickerButton } from '@/components/StickerButton';
import { Body, Display, Label, Strong } from '@/components/Text';
import { useHydration } from '@/context/HydrationContext';
import { formatCount, formatHour, formatInterval, formatMl } from '@/lib/format';
import { remindersSupported } from '@/lib/notifications';
import { AMOUNT_RANGE, GOAL_RANGE, MAX_QUICK_AMOUNTS } from '@/lib/storage';
import { confirm, notice, tap } from '@/lib/ui';
import { outline } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

const GOAL_PRESETS = [1500, 2000, 2500, 3000];
const INTERVAL_PRESETS = [30, 45, 60, 90, 120];

export default function SettingsScreen() {
  const { colors } = useTheme();
  const h = useHydration();
  const { settings } = h;
  const version = Constants.expoConfig?.version;
  const remindersActive = settings.remindersEnabled && remindersSupported;

  const setAmount = (index: number, value: number) => {
    const next = [...settings.quickAmounts];
    next[index] = value;
    h.updateSettings({ quickAmounts: next });
  };

  const removeAmount = (index: number) => {
    if (settings.quickAmounts.length <= 1) return;
    h.updateSettings({
      quickAmounts: settings.quickAmounts.filter((_, i) => i !== index),
    });
  };

  const addAmount = () => {
    if (settings.quickAmounts.length >= MAX_QUICK_AMOUNTS) return;
    const last = settings.quickAmounts[settings.quickAmounts.length - 1] ?? 250;
    h.updateSettings({
      quickAmounts: [...settings.quickAmounts, Math.min(AMOUNT_RANGE.max, last + 250)],
    });
  };

  const toggleReminders = async (enabled: boolean) => {
    const ok = await h.setRemindersEnabled(enabled);
    if (!ok) {
      notice('Notifications are off', 'Allow notifications for Hydrate Me in your phone settings to get nudges.');
    }
  };

  return (
    <Screen>
      <View>
        <Label>Tune it</Label>
        <Display size={34}>Settings</Display>
      </View>

      <View style={styles.section}>
        <Label>Daily goal</Label>
        <Sticker>
          <View style={styles.rowBetween}>
            <View>
              <Display size={34}>{formatMl(settings.dailyGoal)}</Display>
              <Body tone="soft" size={14}>
                {formatCount(settings.dailyGoal)} ml a day
              </Body>
            </View>
            <Stepper
              value={settings.dailyGoal}
              min={GOAL_RANGE.min}
              max={GOAL_RANGE.max}
              step={GOAL_RANGE.step}
              onChange={(dailyGoal) => h.updateSettings({ dailyGoal })}
            />
          </View>
          <View style={styles.chips}>
            {GOAL_PRESETS.map((g) => (
              <Chip
                key={g}
                label={formatMl(g)}
                selected={settings.dailyGoal === g}
                onPress={() => h.updateSettings({ dailyGoal: g })}
              />
            ))}
          </View>
        </Sticker>
      </View>

      <View style={styles.section}>
        <Label>Reminders</Label>
        <Sticker>
          <View style={styles.rowBetween}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Strong size={17}>Nudge me to drink</Strong>
              <Body tone="soft" size={14}>
                {remindersSupported
                  ? 'A notification on a timer, only during your waking hours. Logging a sip restarts it.'
                  : 'Needs the iPhone or Android app.'}
              </Body>
            </View>
            <Switch
              value={settings.remindersEnabled && remindersSupported}
              disabled={!remindersSupported}
              onValueChange={toggleReminders}
              trackColor={{ false: colors.switchOff, true: colors.teal }}
              thumbColor={colors.card}
              ios_backgroundColor={colors.switchOff}
            />
          </View>
          {h.reminderStatus === 'blocked' && (
            <Body tone="danger" size={14} style={{ marginTop: 12 }}>
              Notifications are turned off for Hydrate Me in your phone settings, so nudges will not arrive.
            </Body>
          )}
          <View style={[styles.divider, { backgroundColor: colors.line }]} />
          <Label style={{ marginBottom: 10 }}>Every</Label>
          <View style={styles.chips}>
            {INTERVAL_PRESETS.map((m) => (
              <Chip
                key={m}
                label={formatInterval(m)}
                selected={settings.reminderInterval === m}
                disabled={!settings.remindersEnabled || !remindersSupported}
                onPress={() => h.updateSettings({ reminderInterval: m })}
              />
            ))}
          </View>
          <View style={[styles.divider, { backgroundColor: colors.line }]} />
          <Label style={{ marginBottom: 10 }}>Waking hours</Label>
          <View style={[styles.rowBetween, { opacity: remindersActive ? 1 : 0.4 }]}>
            <Body>From</Body>
            <Stepper
              value={settings.wakeStart}
              min={0}
              max={settings.wakeEnd - 1}
              step={1}
              onChange={(wakeStart) => h.updateSettings({ wakeStart })}>
              <Strong size={16}>{formatHour(settings.wakeStart)}</Strong>
            </Stepper>
          </View>
          <View style={[styles.rowBetween, { marginTop: 10, opacity: remindersActive ? 1 : 0.4 }]}>
            <Body>Until</Body>
            <Stepper
              value={settings.wakeEnd}
              min={settings.wakeStart + 1}
              max={24}
              step={1}
              onChange={(wakeEnd) => h.updateSettings({ wakeEnd })}>
              <Strong size={16}>{formatHour(settings.wakeEnd)}</Strong>
            </Stepper>
          </View>
        </Sticker>
      </View>

      <View style={styles.section}>
        <Label>Quick add buttons</Label>
        <Sticker padding={0}>
          {settings.quickAmounts.map((amount, i) => (
            <View
              key={i}
              style={[
                styles.amountRow,
                i > 0 && {
                  borderTopWidth: outline,
                  borderTopColor: colors.line,
                },
              ]}>
              <Stepper
                value={amount}
                min={AMOUNT_RANGE.min}
                max={AMOUNT_RANGE.max}
                step={AMOUNT_RANGE.step}
                onChange={(v) => setAmount(i, v)}>
                <Strong size={17}>{formatMl(amount)}</Strong>
              </Stepper>
              <View style={{ flex: 1 }} />
              {settings.quickAmounts.length > 1 && (
                <RoundButton accessibilityLabel={`Remove ${formatMl(amount)} button`} onPress={() => removeAmount(i)}>
                  <CloseIcon color={colors.ink} size={14} />
                </RoundButton>
              )}
            </View>
          ))}
          {settings.quickAmounts.length < MAX_QUICK_AMOUNTS && (
            <Pressable
              onPress={() => {
                tap();
                addAmount();
              }}
              style={({ pressed }) => [
                styles.addRow,
                {
                  borderTopColor: colors.line,
                  backgroundColor: pressed ? colors.sand : 'transparent',
                },
              ]}>
              <PlusIcon color={colors.ink} size={16} />
              <Strong size={15}>Add another</Strong>
              <Body tone="soft" size={13} style={{ marginLeft: 'auto' }}>
                up to {MAX_QUICK_AMOUNTS}
              </Body>
            </Pressable>
          )}
        </Sticker>
      </View>

      <View style={styles.section}>
        <Label>Housekeeping</Label>
        <StickerButton
          tone="card"
          label="Reset settings"
          onPress={() =>
            confirm({
              title: 'Reset settings?',
              message: 'Goal, reminders and quick add buttons go back to the defaults. Today’s sips stay.',
              action: 'Reset',
              onConfirm: h.resetSettings,
            })
          }
        />
      </View>

      <Body tone="soft" size={13} align="center">
        Hydrate Me{version ? ` ${version}` : ''}
      </Body>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  divider: { height: outline, marginVertical: 16 },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 16,
    borderTopWidth: outline,
  },
});
