import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DestinationCard } from '../components/Cards'
import { CategoryIcon } from '../components/CategoryIcon'
import { ExploreTabs } from '../components/ExploreTabs'
import { FilterSelect } from '../components/FilterSelect'
import { IconFilter, IconSearch, IconX } from '../components/Icons'
import { PageHeader } from '../components/Section'
import { Seo } from '../components/Seo'
import { EmptyState, ErrorState, SkeletonGrid, Spinner } from '../components/States'
import { useCategorias } from '../hooks/useConfig'
import { useQuery } from '../hooks/useQuery'
import { cn, ufName } from '../lib/utils'
import { api } from '../services/api'
import type { Destino } from '../types'
import type { Ordenacao } from '../services/types'

const PAGE = 12

export default function Explore() {
  const [params, setParams] = useSearchParams()
  const categoria = params.get('categoria') ?? ''
  const estado = params.get('estado') ?? ''
  const cidade = params.get('cidade') ?? ''
  const experiencia = params.get('experiencia') ?? ''
  const ordenacao = (params.get('ordem') as Ordenacao) || 'relevancia'
  const q = params.get('q') ?? ''
  const [qInput, setQInput] = useState(q)
  const [showFilters, setShowFilters] = useState(false)

  const cats = useCategorias('destino')
  const facetas = useQuery('facetas:destinos', () => api.facetasDestinos())

  const [items, setItems] = useState<Destino[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const filterKey = [categoria, estado, cidade, experiencia, ordenacao, q].join('|')

  async function load(p: number) {
    const filtro = { categoria, estado, cidade, experiencia, ordenacao, q, page: p, pageSize: PAGE }
    p === 1 ? setLoading(true) : setLoadingMore(true)
    setError(null)
    try {
      const res = await api.listDestinos(filtro)
      setItems((cur) => (p === 1 ? res.items : [...cur, ...res.items]))
      setTotal(res.total)
      setPage(p)
    } catch (e) {
      setError(e as Error)
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }

  useEffect(() => { void load(1) }, [filterKey]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => setQInput(q), [q])

  const set = (k: string, v: string) => {
    const next = new URLSearchParams(params)
    if (v) next.set(k, v)
    else next.delete(k)
    if (k === 'estado') next.delete('cidade')
    setParams(next, { replace: true })
  }
  const activeCount = [estado, cidade, experiencia].filter(Boolean).length
  const catById = new Map(cats.data?.map((c) => [c.id, c]))
  const catAtual = cats.data?.find((c) => c.slug === categoria)
  const cidades = (facetas.data?.cidades ?? []).filter((c) => !estado || c.estado === estado)

  return (
    <>
      <Seo title={catAtual ? `${catAtual.nome} para explorar` : 'Explorar destinos'}
        description={catAtual?.descricao ?? 'Encontre cachoeiras, praias, mirantes, montanhas, estradas, parques e cidades históricas para sua próxima viagem.'} />
      <PageHeader title="Explorar" subtitle="Destinos para a sua próxima aventura.">
        <ExploreTabs />
      </PageHeader>

      <div className="container-page mt-5">
        <form onSubmit={(e) => { e.preventDefault(); set('q', qInput.trim()) }} className="flex gap-2">
          <label className="relative flex-1">
            <span className="sr-only">Buscar destino por nome</span>
            <IconSearch size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-mata" />
            <input value={qInput} onChange={(e) => setQInput(e.target.value)} placeholder="Buscar por nome ou cidade" className="input rounded-full pl-10" enterKeyHint="search" />
          </label>
          <button type="button" onClick={() => setShowFilters((s) => !s)} aria-expanded={showFilters} aria-controls="filtros"
            className={cn('btn-ghost relative px-4', showFilters && 'border-mata')}>
            <IconFilter size={18} /><span className="hidden sm:inline">Filtros</span>
            {activeCount > 0 && <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-sol text-[11px] font-bold text-grafite">{activeCount}</span>}
          </button>
        </form>

        <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Categorias">
          <button onClick={() => set('categoria', '')} className={cn('chip', !categoria && 'chip-active')} aria-pressed={!categoria}>Todos</button>
          {cats.data?.map((c) => (
            <button key={c.id} onClick={() => set('categoria', c.slug === categoria ? '' : c.slug)} aria-pressed={c.slug === categoria}
              className={cn('chip', c.slug === categoria && 'chip-active')}>
              <CategoryIcon name={c.icone} size={16} /> {c.nome}
            </button>
          ))}
        </div>

        {showFilters && (
          <div id="filtros" className="mt-3 grid gap-3 rounded-2xl bg-areia-50 p-4 shadow-card sm:grid-cols-2 lg:grid-cols-4">
            <FilterSelect label="Estado" value={estado} onChange={(v) => set('estado', v)}
              options={(facetas.data?.estados ?? []).map((uf) => ({ value: uf, label: ufName(uf) }))} />
            <FilterSelect label="Cidade" value={cidade} onChange={(v) => set('cidade', v)} placeholder="Todas"
              options={cidades.map((c) => ({ value: c.cidade, label: estado ? c.cidade : `${c.cidade} (${c.estado})` }))} />
            <FilterSelect label="Tipo de experiência" value={experiencia} onChange={(v) => set('experiencia', v)}
              options={(facetas.data?.experiencias ?? []).map((x) => ({ value: x, label: x[0].toUpperCase() + x.slice(1) }))} />
            <FilterSelect label="Ordenar por" value={ordenacao === 'relevancia' ? '' : ordenacao} onChange={(v) => set('ordem', v)} placeholder="Relevância"
              options={[{ value: 'nome', label: 'Nome (A–Z)' }, { value: 'recentes', label: 'Atualizados recentemente' }]} />
            {activeCount > 0 && (
              <button onClick={() => setParams(categoria ? { categoria } : {}, { replace: true })} className="inline-flex items-center gap-1 text-sm font-semibold text-mata hover:underline sm:col-span-2 lg:col-span-4 lg:justify-self-start">
                <IconX size={15} /> Limpar filtros
              </button>
            )}
          </div>
        )}

        <div className="mt-6" aria-live="polite">
          {!loading && !error && (
            <p className="mb-3 text-sm text-grafite/70">{total} destino{total === 1 ? '' : 's'}{q && <> para “<strong>{q}</strong>”</>}</p>
          )}
          {error ? <ErrorState error={error} onRetry={() => load(1)} /> : loading ? <SkeletonGrid /> : items.length === 0 ? (
            <EmptyState title="Nenhum destino encontrado" text="Tente remover algum filtro ou buscar por outro nome." />
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((d) => <DestinationCard key={d.id} d={d} cat={catById.get(d.categoria_id ?? '')} />)}
              </div>
              {items.length < total && (
                <div className="mt-6 flex justify-center">
                  {loadingMore ? <Spinner /> : <button onClick={() => load(page + 1)} className="btn-ghost">Carregar mais destinos</button>}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  )
}
