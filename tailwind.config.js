/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx}', './public/index.html'],
  theme: {
    extend: {
      colors: {
        rust: { DEFAULT: '#853F2F', dark: '#6A3124', light: '#A85A47', 50: '#F7EDE9' },
        powder: { DEFAULT: '#9CBBCB', light: '#C9DCE5', dark: '#6E97AB', 50: '#E4EDF2' },
        paper: '#EFF3F5',
        sand: { DEFAULT: '#E2B48B', light: '#F1D9C0', dark: '#C8935F' },
        ink: { DEFAULT: '#2B1D18', soft: '#5C4A43' },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(43,29,24,.06), 0 8px 24px -12px rgba(43,29,24,.18)',
        lift: '0 2px 4px rgba(43,29,24,.08), 0 18px 36px -14px rgba(133,63,47,.35)',
      },
      borderRadius: { xl2: '1.25rem' },
      keyframes: {
        fadeUp: { '0%': { opacity: 0, transform: 'translateY(12px)' }, '100%': { opacity: 1, transform: 'none' } },
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        scaleIn: { '0%': { opacity: 0, transform: 'scale(.96)' }, '100%': { opacity: 1, transform: 'none' } },
        dropIn: { '0%': { opacity: 0, transform: 'translateY(-6px) scale(.98)' }, '100%': { opacity: 1, transform: 'none' } },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        grow: { '0%': { transform: 'scaleY(0)' }, '100%': { transform: 'scaleY(1)' } },
      },
      animation: {
        'fade-up': 'fadeUp .5s cubic-bezier(.2,.7,.2,1) both',
        'fade-in': 'fadeIn .3s ease both',
        'scale-in': 'scaleIn .22s ease both',
        'drop-in': 'dropIn .18s ease both',
        grow: 'grow .7s cubic-bezier(.2,.7,.2,1) both',
      },
    },
  },
  plugins: [],
};
