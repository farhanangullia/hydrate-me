import Svg, { Circle, Line, Path } from 'react-native-svg';

interface IconProps {
  color: string;
  size?: number;
  strokeWidth?: number;
}

const base = (size: number) => ({ width: size, height: size, viewBox: '0 0 24 24', fill: 'none' as const });

export function DropIcon({ color, size = 24, strokeWidth = 2.2, filled = false }: IconProps & { filled?: boolean }) {
  return (
    <Svg {...base(size)}>
      <Path
        d="M12 3.5c3.2 4 6.5 7.6 6.5 11.3a6.5 6.5 0 0 1-13 0C5.5 11.1 8.8 7.5 12 3.5Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
        fill={filled ? color : 'none'}
      />
    </Svg>
  );
}

export function SlidersIcon({ color, size = 24, strokeWidth = 2.2 }: IconProps) {
  return (
    <Svg {...base(size)}>
      <Line x1="4" y1="7" x2="20" y2="7" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Line x1="4" y1="17" x2="20" y2="17" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Circle cx="9" cy="7" r="2.6" fill={color} stroke={color} strokeWidth={strokeWidth} />
      <Circle cx="15" cy="17" r="2.6" fill={color} stroke={color} strokeWidth={strokeWidth} />
    </Svg>
  );
}

export function PlusIcon({ color, size = 24, strokeWidth = 2.6 }: IconProps) {
  return (
    <Svg {...base(size)}>
      <Line x1="12" y1="5" x2="12" y2="19" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Line x1="5" y1="12" x2="19" y2="12" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function MinusIcon({ color, size = 24, strokeWidth = 2.6 }: IconProps) {
  return (
    <Svg {...base(size)}>
      <Line x1="5" y1="12" x2="19" y2="12" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function CloseIcon({ color, size = 24, strokeWidth = 2.4 }: IconProps) {
  return (
    <Svg {...base(size)}>
      <Line x1="6" y1="6" x2="18" y2="18" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Line x1="18" y1="6" x2="6" y2="18" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function SparkIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg {...base(size)}>
      <Path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" fill={color} />
    </Svg>
  );
}
