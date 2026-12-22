/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#EDF0F4',
        surface: '#FFFFFF',
        line: '#D9DEE6',
        ink: { DEFAULT: '#16213A', soft: '#2B3652' },
        muted: '#5B667A',
        accent: { DEFAULT: '#3157D5', soft: '#E7ECFB' },
        marker: { DEFAULT: '#FFE45C', soft: '#FFF6C2' },
        ok: { DEFAULT: '#1F7A4D', soft: '#E3F3EA' },
        warn: { DEFAULT: '#8A5A00', soft: '#FDF0D5' },
        danger: { DEFAULT: '#B3261E', soft: '#FBE7E5' },
      },
      fontFamily: {
        sans: ['"Hanken Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['"Source Serif 4"', 'Georgia', 'ui-serif', 'serif'],
      },
      boxShadow: {
        pop: '0 8px 30px rgba(22, 33, 58, 0.16)',
      },
    },
  },
  plugins: [],
};
