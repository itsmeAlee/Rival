/**
 * Design Tokens extracted from the Kinetic Pitch system.
 * These replace any previous values and must be used across ALL screens.
 */

export const COLORS = {
  background: '#131313',
  surface: '#131313',
  surfaceContainerLowest: '#0e0e0e',
  surfaceContainerLow: '#1c1b1b',
  surfaceContainer: '#201f1f',
  surfaceContainerHigh: '#2a2a2a',
  surfaceContainerHighest: '#353534',
  surfaceVariant: '#353534',
  surfaceBright: '#393939',

  primary: '#CCFF00',           // Electric Lime — primary CTA only
  primaryContainer: '#c3f400',  // Lime gradient end
  primaryFixedDim: '#abd600',   // Lime tint for surfaces

  secondary: '#00F0FF',         // Neon Cyan — links, accents
  secondaryFixedDim: '#00dbe9', // Cyan muted variant
  secondaryFixed: '#7df4ff',    // Cyan light

  onPrimary: '#283500',         // Dark text on lime bg
  onSurface: '#e5e2e1',         // Primary text
  onSurfaceVariant: '#c4c9ac',  // Muted/secondary text

  error: '#FF4C4C',             // Error and danger states
  offline: '#F59E0B',           // Offline banner amber

  glassBg: 'rgba(53, 53, 52, 0.6)',  // Glass card background
} as const;

export const FONTS = {
  black: '900',
  bold: '700',
  medium: '500',
  regular: '400',
  family: 'Inter',
} as const;

export const GLASS_CARD_STYLE = {
  backgroundColor: 'rgba(53, 53, 52, 0.85)',
  borderRadius: 16,
} as const;

export const TYPOGRAPHY = {
  displayBlack: { fontSize: 30, fontWeight: '900', letterSpacing: -1.5, fontStyle: 'italic' },
  headlineBold: { fontSize: 20, fontWeight: '700', letterSpacing: -0.5 },
  titleBold: { fontSize: 18, fontWeight: '700', letterSpacing: -0.3 },
  bodyMedium: { fontSize: 14, fontWeight: '400' },
  labelSmall: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1.5 },
  labelMedium: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
} as const;

export const SHADOWS = {
  limeglow: {
    shadowColor: '#CCFF00',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 8,
  },
  cyanglow: {
    shadowColor: '#00F0FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 6,
  },
} as const;

// Compatibility exports (if needed)
export const colors = COLORS;
export type ColorToken = keyof typeof COLORS;
