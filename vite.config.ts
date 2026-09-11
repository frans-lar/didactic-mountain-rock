import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Sidan ligger under repo-namnet på GitHub Pages, så JS och CSS måste hämtas
  // därifrån. Byt till '/' om sidan flyttar till en egen domän.
  base: '/didactic-mountain-rock/',
  plugins: [react()],
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
