import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    css: true,
    setupFiles: './vitest.setup.js',
  },
  build: {
    target: 'es2020',
    cssTarget: 'safari15',
  },
})
