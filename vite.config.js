import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',
  // the binder, the rules page, the student learn path, the wiring and connecting pages, and
  // day2.html, which forwards old links to the wiring page
  build: { rollupOptions: { input: { main: 'index.html', rules: 'rules.html', learn: 'learn.html', wiring: 'wiring.html', connect: 'connect.html', start: 'start.html', day2: 'day2.html' } } },
})
