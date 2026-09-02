import { Pressable, StyleSheet } from 'react-native';

import { tap } from '@/lib/ui';
import { outline, radius } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

interface Props {
  onPress: () => void;
  accessibilityLabel: string;
  size?: number;
  disabled?: boolean;
  children: React.ReactNode;
}

export function RoundButton({ onPress, accessibilityLabel, size = 30, disabled, children }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      hitSlop={8}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [
        styles.btn,
        {
          width: size,
          height: size,
          borderColor: colors.line,
          backgroundColor: pressed ? colors.sand : colors.card,
          opacity: disabled ? 0.35 : 1,
        },
      ]}>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { borderRadius: radius.pill, borderWidth: outline, alignItems: 'center', justifyContent: 'center' },
});
