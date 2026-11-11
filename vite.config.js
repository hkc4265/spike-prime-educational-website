import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',
  // the binder, the rules page, the student learn path and the Day 2 class page
  build: { rollupOptions: { input: { main: 'index.html', rules: 'rules.html', learn: 'learn.html', day2: 'day2.html' } } },
})
