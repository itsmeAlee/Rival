import { ExpoConfig, ConfigContext } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Rival',
  slug: 'rival',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'dark',
  splash: {
    image: './assets/splash-icon.png',
    resizeMode: 'contain',
    backgroundColor: '#0A0F1C',
  },
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.rival.app',
  },
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#0A0F1C',
    },
    package: 'com.rival.app',
  },
  web: {
    favicon: './assets/favicon.png',
  },
  scheme: 'rival',
  plugins: ['expo-router', 'expo-font', 'expo-notifications'],
  extra: {
    APPWRITE_ENDPOINT: process.env.APPWRITE_ENDPOINT,
    APPWRITE_PROJECT_ID: process.env.APPWRITE_PROJECT_ID,
  },
});
