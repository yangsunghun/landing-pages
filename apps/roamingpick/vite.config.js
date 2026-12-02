import react from '@vitejs/plugin-react'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const base = '/roamingpick/'
const distRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../dist/roamingpick')

/** JSX에 남은 `/assets/…` 절대 경로를 서브경로 배포에 맞춤 */
function prefixRootAssets() {
  return {
    name: 'prefix-root-assets',
    transform(code, id) {
      if (!/\.(?:jsx?|tsx?)$/.test(id)) return
      if (id.includes('node_modules')) return
      if (!code.includes('/assets/')) return
      return code
        .replace(/(["'])\/assets\//g, `$1${base}assets/`)
        .replace(/, \/assets\//g, `, ${base}assets/`)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [react(), prefixRootAssets()],
  build: {
    outDir: distRoot,
    emptyOutDir: true,
  },
  server: {
    port: 5714,
    strictPort: true,
  },
})