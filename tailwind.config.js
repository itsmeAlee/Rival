/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
    './providers/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        background: '#131313',
        surface: '#131313',
        'surface-container-lowest': '#0e0e0e',
        'surface-container-low': '#1c1b1b',
        'surface-container': '#201f1f',
        'surface-container-high': '#2a2a2a',
        'surface-container-highest': '#353534',
        'surface-variant': '#353534',
        'surface-bright': '#393939',

        primary: '#CCFF00',
        'primary-container': '#c3f400',
        'primary-fixed-dim': '#abd600',

        secondary: '#00F0FF',
        'secondary-fixed-dim': '#00dbe9',
        'secondary-fixed': '#7df4ff',

        'on-primary': '#283500',
        'on-surface': '#e5e2e1',
        'on-surface-variant': '#c4c9ac',

        error: '#FF4C4C',
        offline: '#F59E0B',
      },
      fontFamily: {
        sans: ['Inter_400Regular', 'System'],
        'sans-medium': ['Inter_500Medium', 'System'],
        'sans-semibold': ['Inter_600SemiBold', 'System'],
        'sans-bold': ['Inter_700Bold', 'System'],
        'sans-black': ['Inter_900Black', 'System'],
      },
    },
  },
  plugins: [],
};
