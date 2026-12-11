// Gera dist/sitemap.xml e dist/robots.txt após o build.
// Com Supabase configurado (.env), lista os conteúdos publicados do banco;
// sem ele, usa o conteúdo de demonstração.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { loadSeed } from './seed-data.mjs'

const env = Object.fromEntries(
  ['.env', '.env.production', '.env.local'].filter((f) => existsSync(f))
    .flatMap((f) => readFileSync(f, 'utf8').split('\n'))
    .map((l) => l.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^["']|["']$/g, '')]),
)
const get = (k) => (process.env[k] || env[k] || '').trim()
const SITE = (get('VITE_SITE_URL') || 'https://borasamuca.com.br').replace(/\/$/, '')
const SB_URL = get('VITE_SUPABASE_URL')
const SB_KEY = get('VITE_SUPABASE_ANON_KEY')

async function fromSupabase(table, cols) {
  const res = await fetch(`${SB_URL}/rest/v1/${table}?select=${cols}&status=eq.publicado`, { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } })
  if (!res.ok) throw new Error(`${table}: ${res.status}`)
  return res.json()
}

let destinos, rotas, artigos
if (SB_URL && SB_KEY) {
  try {
    ;[destinos, rotas, artigos] = await Promise.all([
      fromSupabase('destinos', 'slug,data_atualizacao'), fromSupabase('rotas', 'slug,data_atualizacao'), fromSupabase('artigos', 'slug,data_atualizacao'),
    ])
  } catch (e) {
    // Banco fora do ar não pode derrubar a publicação: gera o sitemap só com as páginas fixas.
    console.warn(`[sitemap] Não consegui ler o Supabase (${e.message}). Gerando só as páginas fixas.`)
    ;[destinos, rotas, artigos] = [[], [], []]
  }
} else {
  const s = await loadSeed()
  ;[destinos, rotas, artigos] = [s.seedDestinos, s.seedRotas, s.seedArtigos].map((l) => l.filter((x) => x.status === 'publicado'))
}

const url = (loc, lastmod, priority = '0.7') =>
  `  <url><loc>${SITE}${loc}</loc>${lastmod ? `<lastmod>${lastmod.slice(0, 10)}</lastmod>` : ''}<priority>${priority}</priority></url>`
const entries = [
  url('/', null, '1.0'), url('/explorar', null, '0.9'), url('/mapa', null, '0.8'), url('/rotas', null, '0.8'), url('/dicas', null, '0.8'),
  url('/sobre', null, '0.4'), url('/privacidade', null, '0.2'), url('/termos', null, '0.2'),
  ...destinos.map((d) => url(`/destinos/${d.slug}`, d.data_atualizacao, '0.8')),
  ...rotas.map((r) => url(`/rotas/${r.slug}`, r.data_atualizacao)),
  ...artigos.map((a) => url(`/dicas/${a.slug}`, a.data_atualizacao)),
]
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`
if (!existsSync('dist')) throw new Error('Rode o build antes (pasta dist inexistente).')
writeFileSync('dist/sitemap.xml', xml)
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${SITE}/sitemap.xml\n`)
console.log(`sitemap.xml: ${entries.length} URLs (${SB_URL ? 'Supabase' : 'demonstração'})`)
