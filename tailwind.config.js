/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'cinema-black': '#0B0B0B',
        'cinema-dark': '#141414',
        'cinema-surface': '#262626',
        'cinema-surface-hover': '#353535',
        'vivid-purple': {
          400: '#FF8959',
          500: '#F0632D',
          600: '#BC4217',
        },
        'electric-teal': {
          400: '#34D399',
          500: '#10B981',
        },
        'hot-pink': {
          500: '#FF9955',
        },
        golden: '#FFD166',
        'cinema-text': '#F6F5F0',
        'cinema-text-muted': '#B4B2AE',
      },
      fontFamily: {
        sans: ['-apple-system', 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
