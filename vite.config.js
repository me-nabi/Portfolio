import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // three.js (the hero arm) is ~550 kB, but it is its own lazy chunk that
    // loads after first paint, so it does not slow the page down.
    chunkSizeWarningLimit: 600,
  },
})
