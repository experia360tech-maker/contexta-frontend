import { defineConfig } from 'vite'

export default defineConfig({
  appType: 'spa',
  server: {
    host: '127.0.0.1',
    strictPort: true,
    proxy: {
      '/api/mobile': {
        target: process.env.CONTEXTA_BACKEND_ORIGIN || 'https://contexta-web-backend.onrender.com',
        changeOrigin: true,
        secure: true,
      },
    },
  },
})
