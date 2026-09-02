import { Pressable, StyleSheet } from 'react-native';

import { tap } from '@/lib/ui';
import { outline, radius } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { Strong } from './Text';

interface Props {
  label: string;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
}

export function Chip({ label, selected, onPress, disabled }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? colors.ink : colors.card,
          borderColor: colors.line,
          opacity: disabled ? 0.4 : pressed ? 0.75 : 1,
        },
      ]}>
      <Strong size={14} style={{ color: selected ? colors.paper : colors.ink }}>
        {label}
      </Strong>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderWidth: outline,
    borderRadius: radius.pill,
    paddingHorizontal: 16,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
