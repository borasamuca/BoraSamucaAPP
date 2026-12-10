import { normalize } from '../lib/utils'
import type { Artigo, Categoria, Destino, Rota } from '../types'
import type { ArtigoFiltro, DestinoFiltro, Page, RotaFiltro } from './types'

export function paginate<T>(arr: T[], page = 1, pageSize = 12): Page<T> {
  const start = (page - 1) * pageSize
  return { items: arr.slice(start, start + pageSize), total: arr.length, page, pageSize }
}

export function filterDestinos(all: Destino[], cats: Categoria[], f: DestinoFiltro = {}) {
  let list = all.filter((d) => d.status === 'publicado')
  if (f.categoria) {
    const cat = cats.find((c) => c.slug === f.categoria)
    list = list.filter((d) => d.categoria_id === cat?.id)
  }
  if (f.estado) list = list.filter((d) => d.estado === f.estado)
  if (f.cidade) list = list.filter((d) => normalize(d.cidade) === normalize(f.cidade!))
  if (f.experiencia) list = list.filter((d) => d.experiencias.some((e) => normalize(e) === normalize(f.experiencia!)))
  if (f.q) {
    const q = normalize(f.q)
    list = list.filter((d) => normalize(`${d.nome} ${d.cidade} ${d.estado} ${d.resumo}`).includes(q))
  }
  const ord = f.ordenacao ?? 'relevancia'
  list = [...list].sort((a, b) => {
    if (ord === 'nome') return a.nome.localeCompare(b.nome, 'pt-BR')
    if (ord === 'recentes') return b.data_atualizacao.localeCompare(a.data_atualizacao)
    if (a.destaque !== b.destaque) return a.destaque ? -1 : 1
    if (a.destaque && b.destaque) return a.destaque_ordem - b.destaque_ordem
    return a.nome.localeCompare(b.nome, 'pt-BR')
  })
  return paginate(list, f.page, f.pageSize)
}

export function distanciaMatch(km: number | null, faixa?: RotaFiltro['distancia']) {
  if (!faixa) return true
  if (km == null) return false
  if (faixa === 'ate100') return km <= 100
  if (faixa === '100a300') return km > 100 && km <= 300
  return km > 300
}

export function filterRotas(all: Rota[], f: RotaFiltro = {}) {
  const list = all
    .filter((r) => r.status === 'publicado')
    .filter((r) => !f.estado || r.estado === f.estado)
    .filter((r) => !f.regiao || r.regiao === f.regiao)
    .filter((r) => !f.tipo || r.tipo_de_percurso === f.tipo)
    .filter((r) => !f.experiencia || r.experiencia === f.experiencia)
    .filter((r) => distanciaMatch(r.distancia_km, f.distancia))
    .sort((a, b) => Number(b.destaque) - Number(a.destaque) || a.nome.localeCompare(b.nome, 'pt-BR'))
  return paginate(list, f.page, f.pageSize)
}

export function filterArtigos(all: Artigo[], cats: Categoria[], f: ArtigoFiltro = {}) {
  let list = all.filter((a) => a.status === 'publicado')
  if (f.categoria) {
    const cat = cats.find((c) => c.slug === f.categoria)
    list = list.filter((a) => a.categoria_id === cat?.id)
  }
  list = [...list].sort((a, b) => (b.data_publicacao ?? '').localeCompare(a.data_publicacao ?? ''))
  return paginate(list, f.page, f.pageSize)
}

export function uniqSorted(arr: (string | null | undefined)[]) {
  return [...new Set(arr.filter((x): x is string => !!x))].sort((a, b) => a.localeCompare(b, 'pt-BR'))
}
