import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { RouteCard } from '../components/Cards'
import { ExploreTabs } from '../components/ExploreTabs'
import { FilterSelect } from '../components/FilterSelect'
import { IconX } from '../components/Icons'
import { PageHeader } from '../components/Section'
import { Seo } from '../components/Seo'
import { EmptyState, ErrorState, SkeletonGrid, Spinner } from '../components/States'
import { useQuery } from '../hooks/useQuery'
import { ufName } from '../lib/utils'
import { api } from '../services/api'
import type { RotaFiltro } from '../services/types'
import type { Rota } from '../types'

export default function RoutesList() {
  const [params, setParams] = useSearchParams()
  const f: RotaFiltro = {
    estado: params.get('estado') ?? '', regiao: params.get('regiao') ?? '', tipo: params.get('tipo') ?? '',
    experiencia: params.get('experiencia') ?? '', distancia: (params.get('distancia') as RotaFiltro['distancia']) ?? '',
  }
  const facetas = useQuery('facetas:rotas', () => api.facetasRotas())
  const [items, setItems] = useState<Rota[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [more, setMore] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const key = params.toString()

  async function load(p: number) {
    p === 1 ? setLoading(true) : setMore(true)
    setError(null)
    try {
      const res = await api.listRotas({ ...f, page: p, pageSize: 12 })
      setItems((c) => (p === 1 ? res.items : [...c, ...res.items]))
      setTotal(res.total)
      setPage(p)
    } catch (e) { setError(e as Error) } finally { setLoading(false); setMore(false) }
  }
  useEffect(() => { void load(1) }, [key]) // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k: string, v: string) => {
    const next = new URLSearchParams(params)
    if (v) next.set(k, v)
    else next.delete(k)
    setParams(next, { replace: true })
  }
  const opts = (arr?: string[]) => (arr ?? []).map((x) => ({ value: x, label: x }))

  return (
    <>
      <Seo title="Rotas e estradas" description="Trajetos e estradas para explorar de moto ou de carro, com pontos de parada e recomendações." />
      <PageHeader title="Rotas" subtitle="Estradas e trajetos que valem a viagem.">
        <ExploreTabs />
      </PageHeader>
      <div className="container-page mt-5">
        <div className="grid grid-cols-2 gap-3 rounded-2xl bg-areia-50 p-4 shadow-card md:grid-cols-5">
          <FilterSelect label="Estado" value={f.estado!} onChange={(v) => set('estado', v)} options={(facetas.data?.estados ?? []).map((uf) => ({ value: uf, label: ufName(uf) }))} />
          <FilterSelect label="Região" value={f.regiao!} onChange={(v) => set('regiao', v)} placeholder="Todas" options={opts(facetas.data?.regioes)} />
          <FilterSelect label="Distância" value={f.distancia!} onChange={(v) => set('distancia', v)} placeholder="Qualquer"
            options={[{ value: 'ate100', label: 'Até 100 km' }, { value: '100a300', label: '100 a 300 km' }, { value: 'mais300', label: 'Mais de 300 km' }]} />
          <FilterSelect label="Tipo de estrada" value={f.tipo!} onChange={(v) => set('tipo', v)} options={opts(facetas.data?.tipos)} />
          <FilterSelect label="Experiência" value={f.experiencia!} onChange={(v) => set('experiencia', v)} placeholder="Todas" options={opts(facetas.data?.experiencias)} />
          {key && <button onClick={() => setParams({}, { replace: true })} className="col-span-2 inline-flex items-center gap-1 justify-self-start text-sm font-semibold text-mata hover:underline md:col-span-5"><IconX size={15} /> Limpar filtros</button>}
        </div>
        {f.distancia && <p className="mt-2 text-xs text-grafite/60">O filtro de distância considera apenas rotas com distância cadastrada.</p>}

        <div className="mt-6" aria-live="polite">
          {!loading && !error && <p className="mb-3 text-sm text-grafite/70">{total} rota{total === 1 ? '' : 's'}</p>}
          {error ? <ErrorState error={error} onRetry={() => load(1)} /> : loading ? <SkeletonGrid n={3} /> : items.length === 0 ? (
            <EmptyState title="Nenhuma rota encontrada" text="Tente ajustar os filtros." />
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{items.map((r) => <RouteCard key={r.id} r={r} />)}</div>
              {items.length < total && <div className="mt-6 flex justify-center">{more ? <Spinner /> : <button onClick={() => load(page + 1)} className="btn-ghost">Carregar mais rotas</button>}</div>}
            </>
          )}
        </div>
      </div>
    </>
  )
}
