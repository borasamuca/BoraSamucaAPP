// Carrega os dados de demonstração de src/data/seed.ts compilando-o com o Vite (sem dependências extras).

import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
export async function loadSeed() {
  const { build } = await import('vite')
  const out = await build({
    logLevel: 'silent', configFile: false, root,
    build: { write: false, ssr: path.join(root, 'src/data/seed.ts'), rollupOptions: { output: { format: 'es' } } },
  })
  const code = (Array.isArray(out) ? out[0] : out).output[0].code
  const url = 'data:text/javascript;base64,' + Buffer.from(code).toString('base64')
  return import(url)
}
