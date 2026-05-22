/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#1a3a5c',
          dark: '#0f2a42',
          light: '#2a5a8c',
        },
        success: '#0f6e56',
        danger: '#e24b4a',
        warning: '#ef9f27',
      },
    },
  },
  plugins: [],
}
