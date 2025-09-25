/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2563eb',
          hover: '#1d4ed8',
        },
        secondary: '#64748b',
      },
      spacing: {
        'section': '2rem',
      },
      borderRadius: {
        'container': '0.75rem',
      },
    },
  },
  plugins: [],
  safelist: [
    'bg-green-100',
    'bg-yellow-100', 
    'bg-red-100',
    'bg-gray-100',
    'text-green-800',
    'text-yellow-800',
    'text-red-800',
    'text-gray-800',
  ],
}
