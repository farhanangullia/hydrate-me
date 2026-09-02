import { Image } from 'expo-image';
import { useEffect, useRef } from 'react';
import { Animated, Dimensions, Easing, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { fonts } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
const WAVE_H = 90;

interface Props {
  onDone: () => void;
}

export function Intro({ onDone }: Props) {
  const { colors } = useTheme();
  const mascot = useRef(new Animated.Value(0)).current;
  const words = useRef(new Animated.Value(0)).current;
  const tide = useRef(new Animated.Value(0)).current;
  const curtain = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(mascot, { toValue: 1, damping: 11, stiffness: 120, useNativeDriver: true }),
        Animated.timing(tide, { toValue: 1, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.sequence([
          Animated.delay(250),
          Animated.timing(words, { toValue: 1, duration: 450, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        ]),
      ]),
      Animated.delay(650),
      Animated.timing(curtain, { toValue: 0, duration: 320, easing: Easing.in(Easing.quad), useNativeDriver: true }),
    ]).start(() => onDone());
    const fallback = setTimeout(onDone, 3500);
    return () => clearTimeout(fallback);
  }, [mascot, words, tide, curtain, onDone]);

  return (
    <Animated.View style={[styles.root, { backgroundColor: colors.paper, opacity: curtain }]}>
      <Animated.View
        style={[
          styles.tide,
          {
            transform: [
              { translateY: tide.interpolate({ inputRange: [0, 1], outputRange: [SCREEN_H * 0.4, 0] }) },
            ],
          },
        ]}>
        <Svg width={SCREEN_W} height={WAVE_H} viewBox={`0 0 ${SCREEN_W} ${WAVE_H}`} preserveAspectRatio="none">
          <Path
            d={`M0 40 Q ${SCREEN_W * 0.25} 0 ${SCREEN_W * 0.5} 40 T ${SCREEN_W} 40 L${SCREEN_W} ${WAVE_H} L0 ${WAVE_H} Z`}
            fill={colors.water}
          />
        </Svg>
        <View style={{ height: SCREEN_H * 0.28, backgroundColor: colors.water }} />
      </Animated.View>

      <View style={styles.center}>
        <Animated.View
          style={{
            opacity: mascot,
            transform: [
              { translateY: mascot.interpolate({ inputRange: [0, 1], outputRange: [60, 0] }) },
              { scale: mascot.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) },
            ],
          }}>
          <Image source={require('@/assets/images/mascot.png')} style={styles.mascot} contentFit="contain" />
        </Animated.View>

        <Animated.Text
          style={[
            styles.wordmark,
            {
              color: colors.ink,
              opacity: words,
              transform: [{ translateY: words.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
            },
          ]}>
          hydrate me
        </Animated.Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFillObject, zIndex: 10 },
  tide: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 60 },
  mascot: { width: 200, height: 200 },
  wordmark: { fontFamily: fonts.displayBold, fontSize: 40, marginTop: 8, letterSpacing: -0.5 },
});
