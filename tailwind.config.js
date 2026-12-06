/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          bg: '#292929',
          surface: '#1F1F1F',
          card: '#323232',
          elevated: '#3B3B3B',
          border: '#444444',
          orange: '#F5681B',
          'orange-hover': '#E87232',
          'orange-muted': 'rgba(245, 104, 27, 0.15)',
          indigo: '#343669',
          'indigo-light': '#585375',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
