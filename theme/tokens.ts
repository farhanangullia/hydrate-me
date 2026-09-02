export type Scheme = 'light' | 'dark';

export const themes = {
  light: {
    paper: '#FFF8EA',
    card: '#FFFFFF',
    ink: '#371533',
    inkSoft: '#7D6577',
    line: '#371533',
    shadow: '#371533',
    coral: '#E58072',
    onCoral: '#FFF8EA',
    teal: '#8EB7BF',
    water: '#A7D2DC',
    waterDeep: '#7DB6C4',
    sand: '#F8E2B3',
    glass: '#EDF6F8',
    danger: '#C9463A',
    success: '#3F8A67',
    switchOff: '#D9CFC2',
  },
  dark: {
    paper: '#1B1917',
    card: '#26221F',
    ink: '#F3E9D8',
    inkSoft: '#A89E92',
    line: '#F3E9D8',
    shadow: '#0B0A09',
    coral: '#E58072',
    onCoral: '#1B1917',
    teal: '#8EB7BF',
    water: '#5C9DAB',
    waterDeep: '#3E7F8D',
    sand: '#F8E2B3',
    glass: '#2F2B27',
    danger: '#F28B7F',
    success: '#7DC69E',
    switchOff: '#4A423C',
  },
} as const;

export type ThemeColors = (typeof themes)[Scheme];

export const fonts = {
  display: 'Fredoka_600SemiBold',
  displayBold: 'Fredoka_700Bold',
  displayMedium: 'Fredoka_500Medium',
  body: 'Nunito_400Regular',
  bodySemi: 'Nunito_600SemiBold',
  bodyBold: 'Nunito_700Bold',
  bodyBlack: 'Nunito_800ExtraBold',
} as const;

export const radius = { sm: 12, md: 18, lg: 26, pill: 999 } as const;
export const outline = 2;
export const lift = 4;
