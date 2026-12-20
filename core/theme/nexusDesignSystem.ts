import { palette } from '@/core/theme/palette';

export const NexusDS = {
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    '2xl': 48,
  },
  radius: {
    sm: 12,
    DEFAULT: 16,
    md: 20,
    lg: 24,
    xl: 32,
    full: 9999,
  },
  colors: {
    brand: {
      '50': palette.light.brand50,
      '100': palette.light.brand100,
      '200': palette.light.brand200,
      '300': palette.light.brand300,
      '400': palette.light.brand400,
      '500': palette.light.brand500,
      '600': palette.light.brand600,
      '700': palette.light.brand700,
      '800': palette.light.brand800,
    },
    surface: {
      DEFAULT: palette.light.surface,
      soft: palette.light.surfaceSoft,
      strong: palette.light.surfaceStrong,
    },
    card: palette.light.card,
    ink: palette.light.ink,
    muted: palette.light.muted,
    border: palette.light.border,
    success: palette.light.success,
    danger: palette.light.danger,
    warning: palette.light.warning,
    dark: palette.dark,
  },
  typography: {
    display: 'text-3xl font-extrabold text-ink tracking-tight',
    title: 'text-2xl font-bold text-ink tracking-tight',
    subtitle: 'text-lg font-semibold text-ink',
    body: 'text-base font-normal text-ink/80 leading-relaxed',
    muted: 'text-sm font-normal text-muted leading-relaxed',
    label: 'text-xs font-bold uppercase tracking-[1.2px] text-muted',
    eyebrow: 'text-xs font-bold uppercase tracking-[2px] text-brand-700 dark:text-brand-300',
  },
  shadows: {
    card: 'shadow-card',
    lift: 'shadow-lift',
  },
} as const;

export type NexusDSType = typeof NexusDS;
