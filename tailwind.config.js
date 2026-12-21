/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        night: {
          950: '#050a14',
          900: '#0a1220',
          800: '#0f1a2e',
          700: '#16243d',
          600: '#1f3050',
        },
        pitch: {
          500: '#22c55e',
          400: '#4ade80',
          300: '#86efac',
        },
        accent: {
          500: '#14b8a6',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Sora', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
