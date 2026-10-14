import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',
  // the binder, the rules page and the student learn path
  build: { rollupOptions: { input: { main: 'index.html', rules: 'rules.html', learn: 'learn.html' } } },
})
