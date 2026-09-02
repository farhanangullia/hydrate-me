import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme/useTheme';

const BUBBLES = [
  { top: 40, left: -30, size: 120 },
  { top: 210, right: -50, size: 170 },
  { top: 120, right: 40, size: 28 },
  { top: 430, left: 24, size: 44 },
  { top: 560, right: 12, size: 90 },
  { top: 700, left: -20, size: 140 },
  { top: 660, left: 150, size: 22 },
];

export function BubbleField() {
  const { colors, isDark } = useTheme();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {BUBBLES.map((b, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            top: b.top,
            left: b.left,
            right: b.right,
            width: b.size,
            height: b.size,
            borderRadius: b.size / 2,
            backgroundColor: colors.sand,
            opacity: isDark ? 0.08 : 0.55,
          }}
        />
      ))}
    </View>
  );
}
