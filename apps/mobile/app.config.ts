import { colors } from '@mandalart/tokens';
import type { ExpoConfig } from 'expo/config';

// 스토어에 한 번 올리면 바꿀 수 없다. 첫 출시 전에 확정한다.
const appId = 'com.bongguma.minggijeog';

const config: ExpoConfig = {
  name: '만다라트',
  slug: 'minggijeog',
  scheme: 'mandalart',
  version: '0.1.0',
  orientation: 'portrait',
  userInterfaceStyle: 'automatic',
  backgroundColor: colors.light.bg,
  ios: { bundleIdentifier: appId },
  android: { package: appId },
  plugins: [
    'expo-sqlite',
    [
      'expo-splash-screen',
      { backgroundColor: colors.light.bg, dark: { backgroundColor: colors.dark.bg } },
    ],
  ],
};

export default config;
