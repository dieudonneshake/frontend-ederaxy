import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        green: {
          DEFAULT: '#009639',
          50:  '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#009639',
          700: '#007a2f',
          800: '#166534',
          900: '#14532d',
        },
        brand: { DEFAULT: '#009639', dark: '#007a2f', light: 'rgba(0,150,57,0.12)' },
      },
      fontFamily: {
        sans: ['var(--font-roboto)', 'Roboto', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '0.5rem',
        sm: '0.375rem',
        md: '0.625rem',
        lg: '0.75rem',
        xl: '1rem',
        pill: '9999px',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
export default config;
