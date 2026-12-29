import { build } from 'vite'
import { fileURLToPath } from 'node:url'
import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'

const repo = fileURLToPath(new URL('../', import.meta.url))
const outDir = resolve(repo, 'outputs/pages')
await build({
  configFile: false,
  root: resolve(repo, 'webapp'),
  plugins: [react()],
  publicDir: resolve(repo, 'public'),
  base: '/quanlydoibong/',
  build: { outDir, emptyOutDir: true, sourcemap: false },
})
await writeFile(resolve(outDir, '.nojekyll'), '')
