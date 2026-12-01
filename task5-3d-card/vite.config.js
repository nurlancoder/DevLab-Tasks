import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base so the production build works from any sub-folder (e.g. GitHub Pages).
export default defineConfig({
  base: './',
  plugins: [react()],
})
