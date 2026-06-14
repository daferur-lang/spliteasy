import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: process.env.VITE_BASE_URL ?? '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'SplitEasy',
        short_name: 'SplitEasy',
        description: 'Gastos compartidos sin dramas',
        theme_color: '#10B981',
        background_color: '#111827',
        display: 'standalone',
        start_url: '/'
      }
    })
  ]
})
