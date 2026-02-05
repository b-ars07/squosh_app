import type { Config } from 'tailwindcss'

export default <Config>{
  content: [
    './app/components/**/*.{js,vue,ts}',
    './app/layouts/**/*.vue',
    './app/pages/**/*.vue',
    './app/plugins/**/*.{js,ts}',
    './app/app.vue',
    './app/error.vue'
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#667eea',
          dark: '#764ba2'
        },
        court1: 'rgba(76, 175, 80, 0.3)',
        court2: 'rgba(33, 150, 243, 0.3)',
        resting: 'rgba(255, 193, 7, 0.3)',
        valid: '#4caf50',
        invalid: '#ff5722'
      },
      backgroundImage: {
        'gradient-main': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }
    }
  },
  plugins: []
}
