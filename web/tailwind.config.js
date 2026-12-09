/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#050E1F',
          900: '#08152C',
          800: '#0C1F3D',
          700: '#12294E',
          600: '#1A3766',
        },
        lapis: { DEFAULT: '#1D3B6E', light: '#2B4E8C' },
        sand: {
          50: '#FCF9F3',
          100: '#F6F0E4',
          200: '#EBE0CB',
          300: '#DAC9A8',
          400: '#B9A583',
          500: '#96835F',
        },
        gold: { 300: '#D9B75A', 400: '#C9A227', 500: '#B08A2E', 600: '#8C6B22' },
        ink: '#1B1D21',
        success: '#1E7A4B',
        warning: '#B4761B',
        danger: '#B3362F',
      },
      fontFamily: {
        sans: ['"Vazirmatn Variable"', 'Vazirmatn', 'system-ui', 'sans-serif'],
        naskh: ['"Noto Naskh Arabic Variable"', '"Vazirmatn Variable"', 'serif'],
      },
      fontSize: {
        'display-lg': ['clamp(2.6rem, 6vw, 4.6rem)', { lineHeight: '1.15', letterSpacing: '-0.01em' }],
        'display': ['clamp(2rem, 4.4vw, 3.2rem)', { lineHeight: '1.2' }],
        'heading': ['clamp(1.5rem, 2.6vw, 2.1rem)', { lineHeight: '1.35' }],
        'subheading': ['1.15rem', { lineHeight: '1.6' }],
        'body': ['1rem', { lineHeight: '1.9' }],
        'caption': ['0.8125rem', { lineHeight: '1.7' }],
      },
      boxShadow: {
        soft: '0 18px 50px -30px rgba(8, 21, 44, 0.45)',
        lift: '0 24px 60px -34px rgba(8, 21, 44, 0.6)',
      },
      borderRadius: { xl2: '1.25rem' },
      keyframes: {
        'fade-up': { '0%': { opacity: '0', transform: 'translateY(18px)' }, '100%': { opacity: '1', transform: 'none' } },
        'fade-in': { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        'float-slow': { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
      },
      animation: {
        'fade-up': 'fade-up .7s cubic-bezier(.2,.7,.2,1) both',
        'fade-in': 'fade-in .5s ease both',
        'float-slow': 'float-slow 7s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
