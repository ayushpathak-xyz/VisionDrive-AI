/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        surface: '#FFFFFF',
        canvas: '#F8FAFC',
        border: '#E5E7EB',
        ink: '#111827',
        muted: '#6B7280',
        accent: '#5B8DEF',
        danger: '#EF4444',
      },
      boxShadow: {
        soft: '0 1px 3px 0 rgba(17, 24, 39, 0.04), 0 1px 2px -1px rgba(17, 24, 39, 0.03)',
        card: '0 4px 16px -2px rgba(17, 24, 39, 0.04)',
      },
    },
  },
  plugins: [],
}
