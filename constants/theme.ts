/**
 * Color tokens matching tailwind.config.js — use these in StyleSheet
 * and inline styles where Tailwind classes cannot be applied.
 */
export const colors = {
  primary: '#6C5CE7',
  secondary: '#00D2D3',
  surface: '#1A1F35',
  background: '#0A0F1C',
  textPrimary: '#F0F0F5',
  textSecondary: '#8B8B9E',
  success: '#00C48C',
  warning: '#FF8C00',
  danger: '#FF4757',
  offline: '#F59E0B',
} as const;

export type ColorToken = keyof typeof colors;
