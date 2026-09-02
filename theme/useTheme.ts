import { useColorScheme } from '@/hooks/useColorScheme';
import { themes, type Scheme, type ThemeColors } from './tokens';

export function useTheme(): { scheme: Scheme; colors: ThemeColors; isDark: boolean } {
  const scheme: Scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return { scheme, colors: themes[scheme], isDark: scheme === 'dark' };
}
