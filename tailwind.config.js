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
        primary: '#6C5CE7',
        secondary: '#00D2D3',
        surface: '#1A1F35',
        background: '#0A0F1C',
        'text-primary': '#F0F0F5',
        'text-secondary': '#8B8B9E',
        success: '#00C48C',
        warning: '#FF8C00',
        danger: '#FF4757',
        offline: '#F59E0B',
      },
      fontFamily: {
        sans: ['Inter_400Regular', 'System'],
        'sans-medium': ['Inter_500Medium', 'System'],
        'sans-semibold': ['Inter_600SemiBold', 'System'],
        'sans-bold': ['Inter_700Bold', 'System'],
      },
    },
  },
  plugins: [],
};
