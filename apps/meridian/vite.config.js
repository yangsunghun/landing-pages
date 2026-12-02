import react from '@vitejs/plugin-react'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const distRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../dist')

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: distRoot,
    emptyOutDir: true,
  },
})