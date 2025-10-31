// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  
  // Local development server config
  server: {
    port: 5173,
    open: true, // automatically open browser
    proxy: {
      // Proxy API calls to backend during local dev
      '/tasks': 'http://localhost:3000',
      '/insights': 'http://localhost:3000'
    }
  },

  // Build output configuration
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false
  },

  // Optional: cleaner import paths (e.g., '@/components/TaskList')
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  }
})
