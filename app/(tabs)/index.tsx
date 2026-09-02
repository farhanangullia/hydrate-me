import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { CloseIcon, SparkIcon } from '@/components/icons';
import { RoundButton } from '@/components/RoundButton';
import { Screen } from '@/components/Screen';
import { Sticker } from '@/components/Sticker';
import { StickerButton } from '@/components/StickerButton';
import { Body, Display, Label, Strong } from '@/components/Text';
import { WeekChart } from '@/components/WeekChart';
import { Vessel } from '@/components/Vessel';
import { useHydration } from '@/context/HydrationContext';
import { now } from '@/lib/clock';
import { formatCount, formatMl, formatTime, greeting, shortDate } from '@/lib/format';
import { nextReminder } from '@/lib/schedule';
import { celebrate, confirm, tap } from '@/lib/ui';
import { lift, outline, radius } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

const QUICK_GAP = 8;

export default function TodayScreen() {
  const { colors } = useTheme();
  const h = useHydration();
  const [clock, setClock] = useState(now);
  const wasMet = useRef<boolean | null>(null);
  const [rowWidth, setRowWidth] = useState(0);

  useEffect(() => {
    if (!h.ready) return;
    if (wasMet.current !== null && h.goalMet && !wasMet.current) celebrate();
    wasMet.current = h.goalMet;
  }, [h.goalMet, h.ready]);

  useEffect(() => {
    const tick = setInterval(() => setClock(now()), 30_000);
    return () => clearInterval(tick);
  }, []);

  const columns = h.settings.quickAmounts.length === 4 ? 2 : Math.min(3, h.settings.quickAmounts.length);
  const quickWidth = rowWidth ? (rowWidth - QUICK_GAP * (columns - 1)) / columns - lift : undefined;
  const percent = Math.round((h.total / h.settings.dailyGoal) * 100);
  const remaining = Math.max(0, h.settings.dailyGoal - h.total);

  const nudge = {
    unsupported: 'Phone only',
    off: 'Off',
    blocked: 'Blocked',
    failed: 'Unavailable',
    pending: '…',
    on: formatNext(h.reminderAnchor, h.settings, clock),
  }[h.reminderStatus];
  const metDays = h.week.filter((d) => d.met).length;

  return (
    <Screen>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Label>{shortDate()}</Label>
          <Display size={34}>{greeting()}</Display>
          <Body tone="soft">
            {h.goalMet
              ? 'Goal done. Anything more is a bonus.'
              : h.total === 0
                ? 'Nothing logged yet. First sip sets the pace.'
                : `${formatMl(remaining)} to go.`}
          </Body>
        </View>
        <Image source={require('@/assets/images/mascot.png')} style={styles.mascot} contentFit="contain" />
      </View>

      <Sticker padding={0}>
        <View style={styles.hero}>
          <Vessel level={h.progress} width={116} />
          <View style={{ flex: 1 }}>
            <Label>Today</Label>
            <View style={styles.bigNumber}>
              <Display size={44}>{formatCount(h.total)}</Display>
              <Strong tone="soft" size={15}>
                ml
              </Strong>
            </View>
            <Body tone="soft" size={15}>
              of {formatMl(h.settings.dailyGoal)} goal
            </Body>
            <View style={styles.badgeRow}>
              {h.goalMet ? (
                <View style={[styles.badge, { backgroundColor: colors.coral, borderColor: colors.line }]}>
                  <SparkIcon color={colors.onCoral} size={14} />
                  <Strong size={13} tone="onCoral">
                    Goal met
                  </Strong>
                </View>
              ) : (
                <View style={[styles.badge, { backgroundColor: colors.sand, borderColor: colors.line }]}>
                  <Strong size={13} style={{ color: '#371533' }}>
                    {percent}%
                  </Strong>
                </View>
              )}
            </View>
          </View>
        </View>
        <View style={[styles.stats, { borderTopColor: colors.line }]}>
          <Stat label="Last sip" value={h.lastSipAt ? formatTime(h.lastSipAt) : '—'} />
          <View style={[styles.statDivider, { backgroundColor: colors.line }]} />
          <Stat label="Next nudge" value={nudge} />
        </View>
      </Sticker>

      <View style={styles.section}>
        <Label>Log a drink</Label>
        <View style={styles.quickRow} onLayout={(e) => setRowWidth(e.nativeEvent.layout.width)}>
          {h.settings.quickAmounts.map((amount, i) => (
            <StickerButton
              key={`${amount}-${i}`}
              label={`+ ${formatMl(amount)}`}
              size="lg"
              haptic="medium"
              onPress={() => h.addSip(amount)}
              style={{ width: quickWidth }}
            />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHead}>
          <Label>Last 7 days</Label>
          <Label tone={h.streak > 0 ? 'coral' : 'soft'}>{h.streak > 0 ? `${h.streak} day streak` : 'No streak yet'}</Label>
        </View>
        <Sticker>
          <WeekChart days={h.week} />
          <Body tone="soft" size={13} style={{ marginTop: 12 }}>
            {metDays === 0 ? 'No days at goal yet this week.' : `${metDays} of 7 days at goal.`}
          </Body>
        </Sticker>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHead}>
          <Label>Sips today</Label>
          {h.sips.length > 0 && (
            <Pressable
              hitSlop={10}
              onPress={() =>
                confirm({
                  title: 'Start the day over?',
                  message: 'This clears every sip logged today.',
                  action: 'Clear',
                  onConfirm: () => {
                    tap('medium');
                    h.clearToday();
                  },
                })
              }>
              <Label tone="danger">Clear</Label>
            </Pressable>
          )}
        </View>
        <Sticker padding={0}>
          {h.sips.length === 0 ? (
            <View style={styles.empty}>
              <Strong>Empty glass.</Strong>
              <Body tone="soft" size={14} align="center">
                Tap one of the buttons above when you drink something.
              </Body>
            </View>
          ) : (
            h.sips.map((sip, i) => (
              <View
                key={sip.id}
                style={[
                  styles.sipRow,
                  i > 0 && {
                    borderTopWidth: outline,
                    borderTopColor: colors.line,
                  },
                ]}>
                <Strong size={15} style={{ width: 84 }}>
                  {formatTime(new Date(sip.at))}
                </Strong>
                <Body style={{ flex: 1 }}>{formatMl(sip.amount)}</Body>
                <RoundButton accessibilityLabel={`Remove ${formatMl(sip.amount)}`} onPress={() => h.removeSip(sip.id)}>
                  <CloseIcon color={colors.ink} size={14} />
                </RoundButton>
              </View>
            ))
          )}
        </Sticker>
      </View>
    </Screen>
  );
}

function formatNext(
  anchor: Date | null,
  settings: { reminderInterval: number; wakeStart: number; wakeEnd: number },
  from: Date,
) {
  if (!anchor) return '…';
  const next = nextReminder(anchor, settings.reminderInterval, settings, from);
  if (!next) return '…';
  const sameDay = next.toDateString() === from.toDateString();
  return sameDay ? formatTime(next) : `Tomorrow ${formatTime(next)}`;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Label size={11}>{label}</Label>
      <Strong size={17}>{value}</Strong>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  mascot: { width: 92, height: 92, marginRight: -8, marginBottom: -6 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 18, padding: 18 },
  bigNumber: { flexDirection: 'row', alignItems: 'baseline', gap: 5 },
  badgeRow: { flexDirection: 'row', marginTop: 12 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    height: 30,
    borderRadius: radius.pill,
    borderWidth: outline,
  },
  stats: { flexDirection: 'row', borderTopWidth: outline },
  stat: { flex: 1, paddingVertical: 12, paddingHorizontal: 18, gap: 2 },
  statDivider: { width: outline },
  section: { gap: 10 },
  sectionHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: QUICK_GAP },
  empty: { padding: 24, alignItems: 'center', gap: 4 },
  sipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 8,
  },
});
