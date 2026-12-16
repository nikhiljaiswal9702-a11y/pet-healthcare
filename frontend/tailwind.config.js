/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Bricolage Grotesque"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#effcf9', 100: '#c9f5ec', 200: '#95e9da', 300: '#5cd6c5', 400: '#2fbcae',
          500: '#16a095', 600: '#0f8179', 700: '#10675f', 800: '#11534e', 900: '#12453f',
        },
        leaf: { 50: '#f1fbf3', 100: '#dff6e3', 500: '#34b36b', 600: '#27935a' },
      },
      boxShadow: { soft: '0 1px 2px rgba(16,24,40,.04), 0 6px 20px -6px rgba(16,24,40,.08)' },
    },
  },
  plugins: [],
};
