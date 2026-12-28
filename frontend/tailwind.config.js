/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: { accent: { DEFAULT: '#0f766e', soft: 'rgba(15, 118, 110, 0.12)' } },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'], mono: ['ui-monospace', 'Menlo', 'monospace'] },
      fontSize: { '2xs': ['11px', '16px'] },
    },
  },
  plugins: [],
}
