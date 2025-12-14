/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bg-primary': '#0f172a',
        'bg-secondary': '#1e293b',
        'bg-tertiary': '#334155',
        'bg-card': '#1e293b',
        'text-primary': '#f8fafc',
        'text-secondary': '#cbd5e1',
        'text-muted': '#94a3b8',
        'text-accent': '#60a5fa',
        'primary': '#3b82f6',
        'primary-dark': '#2563eb',
        'primary-light': '#60a5fa',
        'secondary': '#06b6d4',
        'secondary-dark': '#0891b2',
        'accent': '#8b5cf6',
        'accent-light': '#a78bfa',
        'success': '#10b981',
        'warning': '#f59e0b',
        'error': '#ef4444',
        'border-light': '#334155',
        'border-medium': '#475569',
      },
      animation: {
        'float': 'float 3s ease-in-out infinite',
        'slide-up': 'slideInUp 0.6s ease-out',
        'slide-left': 'slideInLeft 0.6s ease-out',
        'slide-right': 'slideInRight 0.6s ease-out',
        'fade-in': 'fadeIn 0.8s ease-out',
        'pulse': 'pulse 2s ease-in-out infinite',
        'rotate': 'rotate 20s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        slideInUp: {
          'from': {
            opacity: '0',
            transform: 'translateY(30px)',
          },
          'to': {
            opacity: '1',
            transform: 'translateY(0)',
          },
        },
        slideInLeft: {
          'from': {
            opacity: '0',
            transform: 'translateX(-30px)',
          },
          'to': {
            opacity: '1',
            transform: 'translateX(0)',
          },
        },
        slideInRight: {
          'from': {
            opacity: '0',
            transform: 'translateX(30px)',
          },
          'to': {
            opacity: '1',
            transform: 'translateX(0)',
          },
        },
        fadeIn: {
          'from': { opacity: '0' },
          'to': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
