import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',
  // two pages: the binder and the student learn path
  build: { rollupOptions: { input: { main: 'index.html', learn: 'learn.html' } } },
})
