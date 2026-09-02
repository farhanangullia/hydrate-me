import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Body, Display } from '@/components/Text';
import { useTheme } from '@/theme/useTheme';

export default function NotFoundScreen() {
  const { colors } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: colors.paper }]}>
      <Display size={30} align="center">
        Nothing here.
      </Display>
      <Link href="/" style={styles.link}>
        <Body tone="coral">Back to today</Body>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  link: { paddingVertical: 12 },
});
