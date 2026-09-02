import { StyleSheet, View } from 'react-native';

import type { DayStat } from '@/lib/history';
import { outline, radius } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { Label, Strong } from './Text';

interface Props {
  days: DayStat[];
}

const BAR_HEIGHT = 76;

export function WeekChart({ days }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      {days.map((d) => {
        const ratio = d.goal > 0 ? Math.min(1, d.total / d.goal) : 0;
        return (
          <View key={d.day} style={styles.col} accessibilityLabel={`${d.label}: ${d.total} of ${d.goal} ml`}>
            <View style={[styles.track, { borderColor: colors.line, backgroundColor: colors.glass }]}>
              <View
                style={[
                  styles.fill,
                  {
                    height: `${Math.round(ratio * 100)}%`,
                    backgroundColor: d.met ? colors.coral : colors.water,
                    borderTopWidth: ratio > 0 ? outline : 0,
                    borderTopColor: colors.line,
                  },
                ]}
              />
            </View>
            {d.isToday ? (
              <Strong size={12} align="center">
                {d.label}
              </Strong>
            ) : (
              <Label size={11} align="center" style={{ letterSpacing: 0 }}>
                {d.label}
              </Label>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, alignItems: 'flex-end' },
  col: { flex: 1, alignItems: 'center', gap: 6 },
  track: {
    width: '100%',
    height: BAR_HEIGHT,
    borderWidth: outline,
    borderRadius: radius.sm,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  fill: { width: '100%' },
});
