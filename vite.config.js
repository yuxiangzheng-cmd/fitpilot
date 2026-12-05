import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // GitHub Pages serves the site from a /fitpilot/ sub-path; local dev stays at the root.
  base: process.env.GITHUB_ACTIONS ? '/fitpilot/' : '/',
  plugins: [react(), tailwindcss()],
  server: { host: true, port: 8000 },
})
