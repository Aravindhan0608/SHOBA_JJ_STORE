/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: { DEFAULT: '#0B0B0D', 950: '#060607', 900: '#101013', 800: '#16161A', 700: '#202026' },
        charcoal: { DEFAULT: '#141418', light: '#1E1E24' },
        ivory: '#F5F1E8',
        silver: '#A6A6AF',
        line: '#2A2A31',
        gold: { DEFAULT: '#D4AF37', light: '#E5C76B', dark: '#A88622', muted: '#9A7D2E' },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'Cambria', '"Times New Roman"', 'Times', 'serif'],
        serif: ['"Playfair Display"', 'Georgia', 'Cambria', '"Times New Roman"', 'Times', 'serif'],
        sans: [
          'Inter',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'Oxygen',
          'Ubuntu',
          'Cantarell',
          '"Open Sans"',
          '"Helvetica Neue"',
          'sans-serif',
        ],
      },
      fontSize: {
        '4xl': ['2.25rem', { lineHeight: '1.2' }],
        '5xl': ['3rem', { lineHeight: '1.15' }],
        '6xl': ['3.75rem', { lineHeight: '1.1' }],
        '7xl': ['4.5rem', { lineHeight: '1.08' }],
      },
      boxShadow: {
        card: '0 2px 6px rgba(0,0,0,0.35), 0 10px 28px rgba(0,0,0,0.45)',
        lift: '0 14px 36px rgba(0,0,0,0.65)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: { 'fade-up': 'fade-up 0.6s ease-out both' },
    },
  },
  plugins: [],
};
