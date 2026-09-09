/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eff8ff',
          100: '#dbeefe',
          200: '#bfe3ff',
          300: '#93d1ff',
          400: '#5bb0ff',
          500: '#2f8ef7',
          600: '#1d76e5',
          700: '#1b63c5',
          800: '#1d4ea3',
          900: '#1d447d',
          950: '#122748',
        },
        surface: {
          50: '#f4f9ff',
          100: '#edf4ff',
          200: '#dfeeff',
          300: '#cfe3ff',
          400: '#b7d4ff',
          500: '#8ab6f7',
          600: '#5d8fe0',
          700: '#466bb0',
          800: '#2d436d',
          900: '#1d2d47',
          950: '#0d1728',
          975: '#091421',
        },
      },
      fontFamily: {
        sans: ['Outfit', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-in': 'slideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp: { from: { transform: 'translateY(20px)', opacity: '0' }, to: { transform: 'translateY(0)', opacity: '1' } },
        slideIn: { from: { transform: 'translateX(-20px)', opacity: '0' }, to: { transform: 'translateX(0)', opacity: '1' } },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        glow: {
          'from': { boxShadow: '0 0 10px rgba(47, 142, 247, 0.2), 0 0 20px rgba(47, 142, 247, 0.18)' },
          'to': { boxShadow: '0 0 15px rgba(47, 142, 247, 0.4), 0 0 30px rgba(47, 142, 247, 0.25)' },
        }
      },
      backgroundImage: {
        'glass-gradient': 'linear-gradient(135deg, rgba(255, 255, 255, 0.6) 0%, rgba(196, 223, 255, 0.18) 100%)',
        'glow-conic': 'conic-gradient(from 180deg at 50% 50%, #76b9ff 0deg, #3d8ef8 120deg, #1d76e5 240deg, #76b9ff 360deg)',
      },
      boxShadow: {
        'glass': '0 18px 45px 0 rgba(62, 108, 171, 0.12)',
        'glass-light': '0 10px 25px 0 rgba(71, 117, 184, 0.08)',
        'neon': '0 0 18px rgba(47, 142, 247, 0.28)',
      }
    },
  },
  plugins: [],
}
