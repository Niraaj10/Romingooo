import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        sky: {
          50: '#F2F9FF',
          100: '#DCEEFB',
          300: '#8CC4EE',
          500: '#2F80C8',
          600: '#1F6AAE',
        },
        sun: {
          100: '#FFF1D6',
          400: '#F5A524',
        },
        ink: '#0B1220',
        slate: '#5B6B7F',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
