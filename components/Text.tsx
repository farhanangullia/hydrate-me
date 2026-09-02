import { Text, type TextProps, type TextStyle } from 'react-native';

import { fonts } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

type Tone = 'ink' | 'soft' | 'coral' | 'danger' | 'success' | 'onCoral' | 'paper';

interface Props extends TextProps {
  tone?: Tone;
  size?: number;
  align?: TextStyle['textAlign'];
}

function useTone(tone: Tone) {
  const { colors } = useTheme();
  switch (tone) {
    case 'soft':
      return colors.inkSoft;
    case 'coral':
      return colors.coral;
    case 'danger':
      return colors.danger;
    case 'success':
      return colors.success;
    case 'onCoral':
      return colors.onCoral;
    case 'paper':
      return colors.paper;
    default:
      return colors.ink;
  }
}

export function Display({ tone = 'ink', size = 32, align, style, ...rest }: Props) {
  const color = useTone(tone);
  return (
    <Text
      {...rest}
      style={[{ fontFamily: fonts.displayBold, fontSize: size, lineHeight: size * 1.1, color, textAlign: align }, style]}
    />
  );
}

export function Body({ tone = 'ink', size = 16, align, style, ...rest }: Props) {
  const color = useTone(tone);
  return (
    <Text
      {...rest}
      style={[{ fontFamily: fonts.body, fontSize: size, lineHeight: size * 1.45, color, textAlign: align }, style]}
    />
  );
}

export function Strong({ tone = 'ink', size = 16, align, style, ...rest }: Props) {
  const color = useTone(tone);
  return (
    <Text
      {...rest}
      style={[{ fontFamily: fonts.bodyBold, fontSize: size, lineHeight: size * 1.4, color, textAlign: align }, style]}
    />
  );
}

export function Label({ tone = 'soft', size = 12, align, style, ...rest }: Props) {
  const color = useTone(tone);
  return (
    <Text
      {...rest}
      style={[
        { fontFamily: fonts.bodyBlack, fontSize: size, lineHeight: size * 1.4, letterSpacing: 1.4, textTransform: 'uppercase', color, textAlign: align },
        style,
      ]}
    />
  );
}
