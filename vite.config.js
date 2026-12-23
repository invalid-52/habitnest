import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import hosting from './vercel.json'

// Cache the exact Vite bundles, even when the first visit is the last online one.
function offlineShell() {
  return {
    name: 'habitnest-offline-shell',
    apply: 'build',
    writeBundle({ dir }, bundle) {
      const assets = Object.keys(bundle)
        .filter((file) => /\.(css|js)$/.test(file))
        .sort()
      const worker = readFileSync('public/sw.js', 'utf8')
      const revision = createHash('sha256')
        .update(worker)
        .update(assets.join('|'))
        .digest('hex')
        .slice(0, 16)
      writeFileSync(
        join(dir, 'sw.js'),
        worker
          .replace('habitnest-dev', 'habitnest-' + revision)
          .replace('/* VITE_ASSETS */', assets.map((file) => JSON.stringify('./' + file)).join(',')),
      )
    },
  }
}

export default defineConfig({
  base: './',
  css: { postcss: { plugins: [] } },
  preview: {
    headers: Object.fromEntries(
      hosting.headers
        .find((rule) => rule.source === '/(.*)')
        .headers.map(({ key, value }) => [key, value]),
    ),
  },
  plugins: [react(), offlineShell()],
})
