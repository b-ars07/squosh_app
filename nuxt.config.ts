// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  devtools: { enabled: true },

  future: {
    compatibilityVersion: 4
  },

  nitro: {
    preset: 'node-server'
  },

  runtimeConfig: {
    databaseUrl: process.env.DATABASE_URL
  },

  modules: [
    '@nuxtjs/tailwindcss',
    '@pinia/nuxt',
    '@vite-pwa/nuxt'
  ],

  app: {
    head: {
      title: 'Сквош турнир',
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1, user-scalable=no',
      meta: [
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
        { name: 'theme-color', content: '#667eea' }
      ],
      link: [
        { rel: 'apple-touch-icon', href: '/icons/icon-192x192.svg' }
      ]
    }
  },

  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'Сквош турнир 5 игроков',
      short_name: 'Сквош',
      description: 'Приложение для управления турниром по сквошу',
      theme_color: '#667eea',
      background_color: '#667eea',
      display: 'standalone',
      orientation: 'portrait',
      lang: 'ru',
      icons: [
        {
          src: '/icons/icon-192x192.svg',
          sizes: '192x192',
          type: 'image/svg+xml'
        },
        {
          src: '/icons/icon-512x512.svg',
          sizes: '512x512',
          type: 'image/svg+xml'
        }
      ]
    },
    workbox: {
      navigateFallback: '/',
      globPatterns: ['**/*.{js,css,html,svg,ico}']
    },
    client: {
      installPrompt: true
    },
    devOptions: {
      enabled: false
    }
  },

  tailwindcss: {
    cssPath: '~/assets/css/tailwind.css',
    configPath: 'tailwind.config.ts'
  }
})
