import {StyleSheet} from 'react-native';

export const C = {
  parchment: '#F3EEE2',
  creamSurface: '#FBF8F0',
  parchmentDeep: '#E4DAC4',
  parchmentBg: '#EDE4D1',
  ink: '#43403A',
  ink80: '#5A574E',
  inkSoft: '#6F6A5C',
  inkMuted: '#9A9484',
  tealDeep: '#4F6F6A',
  teal: '#6E8E89',
  tealLight: '#7C9C97',
  tealPale: '#AAC0BA',
  tealMuted: '#CCD7D0',
  clay: '#C98A6E',
  sage: '#A7B9A1',
  dustyBlue: '#9FB6BE',
  sand: '#D8C7A2',
  divider: 'rgba(67, 64, 58, 0.09)',
  border: 'rgba(67, 64, 58, 0.12)',
  borderLight: 'rgba(67, 64, 58, 0.07)',
  inkFaint: 'rgba(67, 64, 58, 0.25)',
  white: '#F6F2E8'
} as const;

// Font family names match the TTF filenames downloaded by `npm run fonts`.
// Both Android (filename-based) and iOS (PostScript name-based) use the same
// strings because Google Fonts sets PostScript names to match the file stem.
export const F = {
  serif: 'Marcellus-Regular',
  sans: 'Jost-Regular',
  sansLight: 'Jost-Light',
};

export const radius = {
  card: 20,
  sheet: 32,
  pill: 999,
  icon: 16,
  node: 27,
};

export const baseEyebrow = StyleSheet.create({
  style: {
    fontSize: 10,
    letterSpacing: 4,
    color: C.inkMuted,
    textTransform: 'uppercase',
  },
}).style;

export const baseBody = StyleSheet.create({
  style: {
    fontSize: 14,
    lineHeight: 24,
    color: C.inkSoft,
  },
}).style;
