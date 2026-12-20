import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Relativa sökvägar gör att sidan fungerar var den än ligger: både under
  // repo-namnet hos github.io och i roten på en egen domän. Hade adressen
  // bakats in hade den ena av dem varit trasig under hela flytten.
  base: './',
  plugins: [react()],
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
