/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';
import type { ImageSourcePropType } from 'react-native';

export const colors = {
  bgDeep: '#090114',
  bgMid: '#1C0636',
  bgCard: '#17082B',
  bgCardBorder: '#3B1B68',
  purpleGlow: '#9333EA',
  purpleNeon: '#A855F7',
  lavender: '#D8B4FE',
  orangeNeon: '#FF7A00',
  yellowAccent: '#FFD000',
  white: '#FFF9FF',
  muted: '#C4B3D4',
} as const;

export type PersonalityMode = 'funny' | 'chaotic' | 'playful';

export const MASCOTS: Record<PersonalityMode, ImageSourcePropType> = {
  funny: require('../../assets/mascots/panda-funny.png'),
  chaotic: require('../../assets/mascots/panda-chaotic.png'),
  playful: require('../../assets/mascots/panda-playful.png'),
};

export const PERSONALITY_META: Record<
  PersonalityMode,
  { label: string; description: string; accent: string }
> = {
  funny: {
    label: 'The Funny',
    description: 'Sarcastic & Savage',
    accent: colors.yellowAccent,
  },
  chaotic: {
    label: 'The Chaotic',
    description: 'Reality Check Mode',
    accent: colors.orangeNeon,
  },
  playful: {
    label: 'The Playful',
    description: 'Chill & Supportive',
    accent: colors.lavender,
  },
};

export const Colors = {
  light: {
    text: '#000000',
    background: '#ffffff',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#60646C',
  },
  dark: {
    text: '#ffffff',
    background: '#000000',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
