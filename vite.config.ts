import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// Deklareras här i stället för att dra in hela Node-typpaketet för en rad.
declare const process: { env: Record<string, string | undefined> }

export default defineConfig({
  // Sidan ligger under repo-namnet på GitHub Pages, så JS och CSS måste hämtas
  // därifrån. Workflowen räknar ut adressen av repots namn, så den följer med
  // automatiskt om repot döps om — och blir "/" när en egen domän används.
  base: process.env.VITE_BASE ?? '/didactic-mountain-rock/',
  plugins: [react()],
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
