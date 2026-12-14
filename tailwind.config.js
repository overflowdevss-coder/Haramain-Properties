/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#AD5838',
        'primary-dark': '#93472C',
        'primary-light': '#E3A285',
        accent: '#1D5B48',
        'accent-dark': '#123B2F',
        background: '#F2F3F1',
        surface: '#FBFBFA',
        ink: '#0E1C17',
        muted: '#5F6762',
        divider: '#DDE1DD',
        deep: '#10271F',
      },
      fontFamily: {
        display: ['"Cabinet Grotesk"', 'ui-sans-serif', 'sans-serif'],
        body: ['"Sentient"', 'Georgia', 'serif'],
        label: ['"Cabinet Grotesk"', 'ui-sans-serif', 'sans-serif'],
        arabic: ['"Amiri"', 'serif'],
      },
      fontSize: {
        'step-1': ['1.4167rem', { lineHeight: '1.3' }],
        'step-2': ['1.8889rem', { lineHeight: '1.2' }],
        'step-3': ['2.5185rem', { lineHeight: '1.1' }],
        'step-4': ['3.3580rem', { lineHeight: '1.05' }],
        'step-5': ['4.4774rem', { lineHeight: '1' }],
        'step-6': ['5.9698rem', { lineHeight: '0.95' }],
      },
      borderRadius: {
        card: '14px',
        '2.5xl': '1.25rem',
        '4xl': '2rem',
        '5xl': '2.5rem',
        '6xl': '3rem',
        '7xl': '4rem',
      },
      animation: {
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        blink: 'blink 1s step-end infinite',
        float: 'float 6s ease-in-out infinite',
        'spin-slow': 'spin 40s linear infinite',
      },
      keyframes: {
        blink: { '0%, 100%': { opacity: '1' }, '50%': { opacity: '0' } },
        float: { '0%, 100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
      },
    },
  },
  plugins: [],
}
