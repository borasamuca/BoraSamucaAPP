// Gera supabase/seed.sql a partir do conteúdo de demonstração (src/data/seed.ts).
// Uso: npm run seed:sql  → depois execute o arquivo no SQL Editor do Supabase.
import { writeFileSync } from 'node:fs'
import { loadSeed } from './seed-data.mjs'

const s = await loadSeed()
const lit = (v) => {
  if (v === null || v === undefined) return 'null'
  if (typeof v === 'boolean') return v ? 'true' : 'false'
  if (typeof v === 'number') return String(v)
  if (Array.isArray(v) && v.every((x) => typeof x === 'string')) return `array[${v.map(lit).join(',')}]::text[]`
  if (typeof v === 'object') return `'${JSON.stringify(v).replace(/'/g, "''")}'::jsonb`
  return `'${String(v).replace(/'/g, "''")}'`
}
const jsonCols = { destinos: ['galeria'], rotas: ['pontos_de_parada', 'coordenadas'] }
function insert(table, rows) {
  if (!rows.length) return ''
  const cols = Object.keys(rows[0])
  const values = rows.map((r) => '(' + cols.map((c) => {
    const v = r[c]
    if ((jsonCols[table] ?? []).includes(c)) return `'${JSON.stringify(v).replace(/'/g, "''")}'::jsonb`
    return lit(v)
  }).join(', ') + ')').join(',\n  ')
  return `insert into public.${table} (${cols.join(', ')}) values\n  ${values}\non conflict (id) do nothing;\n\n`
}
let sql = '-- Conteúdo de DEMONSTRAÇÃO do BoraSamuca (gerado por scripts/generate-seed-sql.mjs)\n-- Todos os itens têm demo = true. Remova ou substitua por conteúdo verificado.\n\n'
sql += insert('categorias', s.seedCategorias)
sql += insert('destinos', s.seedDestinos)
sql += insert('rotas', s.seedRotas)
sql += insert('artigos', s.seedArtigos)
const { id, ...cfg } = s.seedConfiguracoes
sql += `update public.configuracoes set ${Object.entries(cfg).map(([k, v]) => `${k} = ${lit(v)}`).join(', ')} where id = '${id}';\n`
writeFileSync(new URL('../supabase/seed.sql', import.meta.url), sql)
console.log('supabase/seed.sql gerado.')
