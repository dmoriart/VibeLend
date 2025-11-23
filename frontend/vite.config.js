import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/apply': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/applications': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      }
    }
  }
})
