export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {
    colors: { navy: { 950: '#040a1c', 900: '#07112b', 800: '#0b1a3d' }, brand: { DEFAULT: '#1456e0', dark: '#0e42b3', light: '#3b82f6' } },
    fontFamily: { sans: ['Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
  } },
  plugins: [],
};
