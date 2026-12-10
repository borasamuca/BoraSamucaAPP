/**
 * Busca global: destinos, rotas, cidades, estados, artigos e categorias.
 * Usa Fuse.js (busca aproximada) com acentos ignorados, o que tolera
 * variações de digitação ("cachoera", "lencois", "sao luiz").
 * Para catálogos muito grandes, o índice pode migrar para busca textual
 * no PostgreSQL (pg_trgm) sem mudar as páginas.
 */
import Fuse from 'fuse.js'
import { api } from '../services/api'
import { normalize, ufName } from './utils'

export type ResultKind = 'destino' | 'rota' | 'artigo' | 'cidade' | 'estado' | 'categoria'

export interface SearchItem {
  kind: ResultKind
  id: string
  title: string
  subtitle: string
  href: string
  keywords: string
  icon?: string
}

export const KIND_LABEL: Record<ResultKind, string> = {
  destino: 'Destino', rota: 'Rota', artigo: 'Dica', cidade: 'Cidade', estado: 'Estado', categoria: 'Categoria',
}

let indexPromise: Promise<{ fuse: Fuse<SearchItem>; items: SearchItem[] }> | null = null

export function resetSearchIndex() {
  indexPromise = null
}

async function buildIndex() {
  const [dest, rotas, arts, cats] = await Promise.all([
    api.listDestinos({ pageSize: 2000 }),
    api.listRotas({ pageSize: 2000 }),
    api.listArtigos({ pageSize: 2000 }),
    api.getCategorias(),
  ])
  const catById = new Map(cats.map((c) => [c.id, c]))
  const items: SearchItem[] = []

  for (const d of dest.items) {
    const cat = d.categoria_id ? catById.get(d.categoria_id) : undefined
    items.push({
      kind: 'destino', id: d.id, title: d.nome, subtitle: `${d.cidade}, ${d.estado}${cat ? ' · ' + cat.nome : ''}`,
      href: `/destinos/${d.slug}`, keywords: `${d.cidade} ${ufName(d.estado)} ${cat?.nome ?? ''} ${d.experiencias.join(' ')} ${d.resumo}`, icon: cat?.icone,
    })
  }
  for (const r of rotas.items) {
    items.push({
      kind: 'rota', id: r.id, title: r.nome, subtitle: `${r.origem} → ${r.destino}`, href: `/rotas/${r.slug}`,
      keywords: `${r.origem} ${r.destino} ${ufName(r.estado)} ${r.regiao ?? ''} ${r.experiencia ?? ''}`, icon: 'estrada',
    })
  }
  for (const a of arts.items) {
    const cat = a.categoria_id ? catById.get(a.categoria_id) : undefined
    items.push({
      kind: 'artigo', id: a.id, title: a.titulo, subtitle: cat?.nome ?? 'Dicas', href: `/dicas/${a.slug}`,
      keywords: `${a.subtitulo ?? ''} ${a.resumo} ${cat?.nome ?? ''}`, icon: cat?.icone,
    })
  }
  for (const c of cats) {
    items.push({
      kind: 'categoria', id: c.id, title: c.nome, subtitle: c.tipo === 'destino' ? 'Categoria de destinos' : 'Categoria de dicas',
      href: c.tipo === 'destino' ? `/explorar?categoria=${c.slug}` : `/dicas?categoria=${c.slug}`, keywords: c.descricao ?? '', icon: c.icone,
    })
  }
  const cidades = new Map<string, { cidade: string; estado: string; n: number }>()
  for (const d of dest.items) {
    const k = `${normalize(d.cidade)}|${d.estado}`
    const cur = cidades.get(k)
    cidades.set(k, { cidade: d.cidade, estado: d.estado, n: (cur?.n ?? 0) + 1 })
  }
  for (const [k, c] of cidades) {
    items.push({
      kind: 'cidade', id: k, title: c.cidade, subtitle: `${ufName(c.estado)} · ${c.n} destino${c.n > 1 ? 's' : ''}`,
      href: `/explorar?estado=${c.estado}&cidade=${encodeURIComponent(c.cidade)}`, keywords: ufName(c.estado), icon: 'cidade',
    })
  }
  for (const uf of new Set([...dest.items.map((d) => d.estado), ...rotas.items.map((r) => r.estado)])) {
    items.push({ kind: 'estado', id: uf, title: ufName(uf), subtitle: `Estado · ${uf}`, href: `/explorar?estado=${uf}`, keywords: uf, icon: 'mapa' })
  }

  const fuse = new Fuse(items, {
    keys: [{ name: 'title', weight: 3 }, { name: 'subtitle', weight: 1.2 }, { name: 'keywords', weight: 0.8 }],
    threshold: 0.38,
    ignoreLocation: true,
    ignoreDiacritics: true,
    minMatchCharLength: 2,
    includeScore: true,
  })
  return { fuse, items }
}

export async function searchAll(q: string, limit = 50): Promise<SearchItem[]> {
  const term = q.trim()
  if (term.length < 2) return []
  if (!indexPromise) indexPromise = buildIndex().catch((e) => { indexPromise = null; throw e })
  const { fuse } = await indexPromise
  return fuse.search(term, { limit }).map((r) => r.item)
}
