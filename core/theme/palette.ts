/**
 * Paleta de Nexus Life.
 * Espejo de los tokens de la web (src/app/globals.css): claro y oscuro.
 */
export const palette = {
  light: {
    surface: '#f8fafc',
    surfaceSoft: '#fcfdff',
    surfaceStrong: '#f1f5f9',
    card: '#ffffff',
    ink: '#0f172a',
    muted: '#5c6c86',
    border: '#e2e8f0',
    brand50: '#eff6ff',
    brand100: '#dbeafe',
    brand200: '#bfdbfe',
    brand300: '#93c5fd',
    brand400: '#60a5fa',
    brand500: '#3b82f6',
    brand600: '#2563eb',
    brand700: '#1d4ed8',
    brand800: '#1e40af',
    success: '#16a34a',
    danger: '#dc2626',
    warning: '#d97706',
  },
  dark: {
    surface: '#090e1a',
    surfaceSoft: '#0c1322',
    surfaceStrong: '#18233a',
    card: '#111a2d',
    ink: '#edf2fa',
    muted: '#94a3b8',
    border: '#27344e',
    brand50: '#111e3a',
    brand100: '#162950',
    brand200: '#1e3a6e',
    brand300: '#93c5fd',
    brand400: '#60a5fa',
    brand500: '#3b82f6',
    brand600: '#2563eb',
    brand700: '#93c5fd',
    brand800: '#bfdbfe',
    success: '#34d36e',
    danger: '#f87171',
    warning: '#f59e0b',
  },
} as const;

export type Palette = typeof palette.light;
