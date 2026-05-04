/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        beige: {
          50: '#fdf8f0',
          100: '#f9edd8',
          200: '#f3dbb0',
          300: '#ebC380',
          400: '#e0a84f',
          500: '#d69130',
          600: '#c47624',
          700: '#a35c20',
          800: '#854a22',
          900: '#6d3e1f',
        },
        sage: {
          50: '#f4f7f4',
          100: '#e3eae2',
          200: '#c7d5c5',
          300: '#a3b89f',
          400: '#7d9877',
          500: '#5e7b58',
          600: '#496345',
          700: '#3b4f38',
          800: '#31402f',
          900: '#293528',
        },
        bark: {
          50: '#faf6f1',
          100: '#f0e7da',
          200: '#e0ccb3',
          300: '#ccaa83',
          400: '#bc8d5d',
          500: '#b07a4a',
          600: '#9a633e',
          700: '#7f4d35',
          800: '#694031',
          900: '#57362b',
        },
        earth: {
          900: '#1a1410',
          800: '#2a2118',
          700: '#3a2e20',
          600: '#4a3b28',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'float-slow': 'float 8s ease-in-out infinite',
        'pulse-soft': 'pulse-soft 2s ease-in-out infinite',
        'progress-fill': 'progress-fill 2s ease-out forwards',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.85', transform: 'scale(1.03)' },
        },
        'progress-fill': {
          '0%': { width: '0%' },
          '100%': { width: '80%' },
        },
      },
    },
  },
  plugins: [],
};