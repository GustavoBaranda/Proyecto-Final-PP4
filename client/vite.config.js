import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import { VitePWA } from "vite-plugin-pwa"

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Proyecto Final PP4',
        short_name: 'PP4',
        start_url: '.',
        display: 'standalone',
        background_color: '#fafafa',
        theme_color: '#ea580c',
        description: 'App de gestión de restaurante y pedidos.',
        icons: [
          {
            src: '/logo.png',
            sizes: '500x500',
            type: 'image/png'
          }
        ]
      }
    })
  ],
  server: {
    port: 5173,
    open: true,
    proxy: {
      '/api': {
        target: 'https://proyecto-final-pp-4-back.vercel.app',
        changeOrigin: true,
        secure: true
      }
    }
  },
})
