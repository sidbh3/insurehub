/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#0B1F3A',
          navyLight: '#12294d',
          blue: '#2563EB',
          blueDark: '#1D4ED8',
          blueLight: '#DBEAFE',
          sky: '#38BDF8',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(11,31,58,0.08), 0 4px 16px rgba(11,31,58,0.06)',
        cardHover: '0 8px 30px rgba(11,31,58,0.14)',
      },
    },
  },
  plugins: [],
}
