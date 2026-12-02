import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// BASE_PATH задається у GitHub Actions (/<назва-репозиторію>/) для GitHub Pages.
// Локально застосунок працює з кореня.
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
