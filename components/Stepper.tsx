import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme/useTheme';
import { MinusIcon, PlusIcon } from './icons';
import { RoundButton } from './RoundButton';

interface Props {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (next: number) => void;
  children?: React.ReactNode;
}

export function Stepper({ value, min, max, step, onChange, children }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <RoundButton size={40} accessibilityLabel="Decrease" disabled={value - step < min} onPress={() => onChange(value - step)}>
        <MinusIcon color={colors.ink} size={18} />
      </RoundButton>
      {children ? <View style={styles.value}>{children}</View> : null}
      <RoundButton size={40} accessibilityLabel="Increase" disabled={value + step > max} onPress={() => onChange(value + step)}>
        <PlusIcon color={colors.ink} size={18} />
      </RoundButton>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  value: { minWidth: 72, alignItems: 'center' },
});
