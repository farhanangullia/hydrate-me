import { useIsFocused } from '@react-navigation/native';
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedProps,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { ClipPath, Defs, Ellipse, G, Path } from 'react-native-svg';

import { useTheme } from '@/theme/useTheme';

const VB_W = 120;
const VB_H = 164;
const RIM_Y = 16;
const RIM_RX = 48;
const RIM_RY = 9;
const FLOOR_Y = 152;

const BODY = `M12 ${RIM_Y} L22 138 Q23 ${FLOOR_Y} 35 ${FLOOR_Y} L85 ${FLOOR_Y} Q97 ${FLOOR_Y} 98 138 L108 ${RIM_Y} A${RIM_RX} ${RIM_RY} 0 0 1 12 ${RIM_Y} Z`;

const AnimatedPath = Animated.createAnimatedComponent(Path);

function wave(level: number, phase: number, amp: number, wavelength: number) {
  'worklet';
  const surface = FLOOR_Y - (FLOOR_Y - RIM_Y + RIM_RY + 2) * level;
  let d = `M0 ${surface.toFixed(1)}`;
  for (let x = 0; x <= VB_W; x += 5) {
    const y = surface + amp * Math.sin((x / wavelength) * Math.PI * 2 + phase);
    d += ` L${x} ${y.toFixed(1)}`;
  }
  return `${d} L${VB_W} ${VB_H} L0 ${VB_H} Z`;
}

interface Props {
  level: number;
  width?: number;
}

export function Vessel({ level, width = 132 }: Props) {
  const { colors, isDark } = useTheme();
  const focused = useIsFocused();
  const hasWater = level > 0;
  const fill = useSharedValue(0);
  const phase = useSharedValue(0);

  useEffect(() => {
    fill.value = withSpring(Math.max(0, Math.min(1, level)), { damping: 16, stiffness: 70, mass: 1.1 });
  }, [level, fill]);

  useEffect(() => {
    if (focused && hasWater) {
      phase.value = withRepeat(withTiming(phase.value + Math.PI * 2, { duration: 3200, easing: Easing.linear }), -1, false);
    } else {
      cancelAnimation(phase);
    }
    return () => cancelAnimation(phase);
  }, [phase, focused, hasWater]);

  const backWave = useAnimatedProps(() => ({ d: wave(fill.value, phase.value + 1.4, 2.6, 70) }));
  const frontWave = useAnimatedProps(() => ({ d: wave(fill.value, phase.value, 3.2, 52) }));

  const height = (width * VB_H) / VB_W;

  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height} viewBox={`0 0 ${VB_W} ${VB_H}`}>
        <Defs>
          <ClipPath id="glass">
            <Path d={BODY} />
          </ClipPath>
        </Defs>

        <Path d={BODY} fill={colors.glass} />

        <G clipPath="url(#glass)">
          <AnimatedPath animatedProps={backWave} fill={colors.waterDeep} />
          <AnimatedPath animatedProps={frontWave} fill={colors.water} />
        </G>

        <Path
          d="M24 34 L31 126"
          stroke="#FFFFFF"
          strokeOpacity={isDark ? 0.28 : 0.7}
          strokeWidth={5}
          strokeLinecap="round"
        />

        <Path d={BODY} fill="none" stroke={colors.line} strokeWidth={3} strokeLinejoin="round" />
        <Ellipse
          cx={VB_W / 2}
          cy={RIM_Y}
          rx={RIM_RX}
          ry={RIM_RY}
          fill={colors.glass}
          fillOpacity={0.55}
          stroke={colors.line}
          strokeWidth={3}
        />
      </Svg>
    </View>
  );
}
