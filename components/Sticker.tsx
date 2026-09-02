import { StyleSheet, View, type ViewProps } from 'react-native';

import { lift, outline, radius } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

interface Props extends ViewProps {
  tone?: 'card' | 'paper' | 'sand' | 'coral' | 'ink';
  rounded?: keyof typeof radius;
  flat?: boolean;
  padding?: number;
}

export function Sticker({ tone = 'card', rounded = 'lg', flat = false, padding = 18, style, children, ...rest }: Props) {
  const { colors } = useTheme();
  const background = {
    card: colors.card,
    paper: colors.paper,
    sand: colors.sand,
    coral: colors.coral,
    ink: colors.ink,
  }[tone];

  return (
    <View style={[styles.wrap, !flat && { marginRight: lift, marginBottom: lift }, style]} {...rest}>
      {!flat && (
        <View
          pointerEvents="none"
          style={[styles.shadow, { backgroundColor: colors.shadow, borderRadius: radius[rounded] }]}
        />
      )}
      <View
        style={[
          styles.face,
          { backgroundColor: background, borderColor: colors.line, borderRadius: radius[rounded], padding },
        ]}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'relative' },
  shadow: { position: 'absolute', top: lift, left: lift, right: -lift, bottom: -lift },
  face: { borderWidth: outline, overflow: 'hidden' },
});
