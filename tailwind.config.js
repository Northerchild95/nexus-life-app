/** @type {import('tailwindcss').Config} */
module.exports = {
  // NativeWind v4 needs "class" to allow a manual color scheme (colorScheme.set()).
  // With the default "media" it only follows the OS and throws on manual changes.
  darkMode: 'class',
  content: [
    './App.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './core/**/*.{ts,tsx}',
    './modules/**/*.{ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      // Misma paleta que la web (src/app/globals.css).
      colors: {
        brand: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#172554',
        },
        accent: {
          aqua: '#eff6ff',
          mint: '#f0f9ff',
          amber: '#fffbeb',
          rose: '#fff1f2',
        },
        surface: {
          DEFAULT: '#f8fafc',
          soft: '#fcfdff',
          strong: '#f1f5f9',
        },
        card: '#ffffff',
        ink: '#0f172a',
        muted: '#5c6c86',
        border: '#e2e8f0',
        success: {
          DEFAULT: '#16a34a',
          dark: '#34d36e',
        },
        danger: {
          DEFAULT: '#dc2626',
          dark: '#f87171',
        },
        warning: {
          DEFAULT: '#d97706',
          dark: '#f59e0b',
        },
        // Dark palette. Must live inside `colors` so Tailwind can generate
        // classes like `dark:bg-dark-surface` or `text-dark-ink`.
        dark: {
          DEFAULT: '#090e1a',
          card: '#111a2d',
          surface: {
            DEFAULT: '#090e1a',
            soft: '#0c1322',
            strong: '#18233a',
          },
          ink: '#edf2fa',
          muted: '#94a3b8',
          border: '#27344e',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px rgba(15, 23, 42, 0.06)',
        lift: '0 1px 2px rgba(15, 23, 42, 0.05), 0 16px 40px rgba(37, 99, 235, 0.16)',
        'dark-card': '0 1px 2px rgba(0, 0, 0, 0.3), 0 10px 30px rgba(0, 0, 0, 0.28)',
      },
      borderRadius: {
        '4xl': '32px',
      },
    },
  },
  plugins: [],
};
