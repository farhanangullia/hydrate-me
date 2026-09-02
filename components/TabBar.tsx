import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { tap } from '@/lib/ui';
import { lift, outline, radius } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { DropIcon, SlidersIcon } from './icons';
import { Strong } from './Text';

const ICONS: Record<string, (props: { color: string; active: boolean }) => React.ReactElement> = {
  index: ({ color, active }) => <DropIcon color={color} size={22} filled={active} />,
  settings: ({ color }) => <SlidersIcon color={color} size={22} />,
};

export function TabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View pointerEvents="box-none" style={[styles.host, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={styles.wrap}>
        <View style={[styles.shadow, { backgroundColor: colors.shadow }]} />
        <View style={[styles.bar, { backgroundColor: colors.card, borderColor: colors.line }]}>
          {state.routes.map((route, index) => {
            const active = state.index === index;
            const { options } = descriptors[route.key];
            const label = typeof options.title === 'string' ? options.title : route.name;
            const color = active ? colors.paper : colors.inkSoft;
            const Icon = ICONS[route.name];

            return (
              <Pressable
                key={route.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                accessibilityLabel={label}
                onPress={() => {
                  const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                  if (!active && !event.defaultPrevented) {
                    tap();
                    navigation.navigate(route.name);
                  }
                }}
                style={[styles.tab, active && { backgroundColor: colors.ink }]}>
                {Icon ? <Icon color={color} active={active} /> : null}
                <Strong size={14} style={{ color }}>
                  {label}
                </Strong>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  host: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', paddingHorizontal: 24 },
  wrap: { position: 'relative', width: '100%', maxWidth: 360, marginRight: lift },
  shadow: { position: 'absolute', top: lift, left: lift, right: -lift, bottom: -lift, borderRadius: radius.pill },
  bar: {
    flexDirection: 'row',
    borderWidth: outline,
    borderRadius: radius.pill,
    padding: 5,
    gap: 4,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: radius.pill,
  },
});
