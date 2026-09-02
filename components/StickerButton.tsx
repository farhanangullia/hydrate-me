import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { tap } from '@/lib/ui';
import { lift, outline, radius } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { Strong } from './Text';

interface Props {
  label?: string;
  onPress: () => void;
  tone?: 'coral' | 'card' | 'ink' | 'sand';
  size?: 'sm' | 'md' | 'lg';
  rounded?: keyof typeof radius;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  haptic?: 'light' | 'medium' | 'heavy';
  children?: React.ReactNode;
  accessibilityLabel?: string;
}

const HEIGHTS = { sm: 40, md: 52, lg: 64 };
const TEXT = { sm: 14, md: 16, lg: 20 };

export function StickerButton({
  label,
  onPress,
  tone = 'coral',
  size = 'md',
  rounded = 'md',
  disabled,
  style,
  haptic = 'light',
  children,
  accessibilityLabel,
}: Props) {
  const { colors } = useTheme();
  const background = { coral: colors.coral, card: colors.card, ink: colors.ink, sand: colors.sand }[tone];
  const text = tone === 'coral' ? colors.onCoral : tone === 'ink' ? colors.paper : colors.ink;
  const r = radius[rounded];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      disabled={disabled}
      onPress={() => {
        tap(haptic);
        onPress();
      }}
      style={[styles.wrap, { opacity: disabled ? 0.45 : 1 }, style]}>
      {({ pressed }) => (
        <>
          <View
            pointerEvents="none"
            style={[styles.shadow, { backgroundColor: colors.shadow, borderRadius: r }]}
          />
          <View
            style={[
              styles.face,
              {
                backgroundColor: background,
                borderColor: colors.line,
                borderRadius: r,
                minHeight: HEIGHTS[size],
                transform: pressed ? [{ translateX: lift }, { translateY: lift }] : [],
              },
            ]}>
            {children ?? (
              <Strong size={TEXT[size]} style={{ color: text }} numberOfLines={1} adjustsFontSizeToFit>
                {label}
              </Strong>
            )}
          </View>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'relative', marginRight: lift, marginBottom: lift },
  shadow: { position: 'absolute', top: lift, left: lift, right: -lift, bottom: -lift },
  face: {
    borderWidth: outline,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
});
