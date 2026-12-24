/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        arabic: ['"Amiri"', 'serif'],
      },
      colors: {
        canvas: '#F3F3EE',
        sage: {
          50: '#F2F7F4',
          100: '#E3F0E8',
          500: '#5C8D73',
          600: '#497860',
          700: '#3B634E',
          900: '#1D3B2C',
        },
        irfan: {
          primary: '#0B4F32',
          dark: '#063521',
          light: '#136F47',
          soft: '#ECFDF5',
          gold: '#D97706',
        },
      },
      boxShadow: {
        soft: '0 4px 24px -4px rgba(15, 23, 42, 0.05), 0 1px 3px rgba(15, 23, 42, 0.03)',
        pill: '0 10px 30px -8px rgba(15, 23, 42, 0.09)',
      },
    },
  },
  plugins: [],
}
