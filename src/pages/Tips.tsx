import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArticlePostCard } from '../components/Cards'
import { CategoryIcon } from '../components/CategoryIcon'
import { IconArrowRight, IconCompass } from '../components/Icons'
import { PageHeader } from '../components/Section'
import { Seo } from '../components/Seo'
import { EmptyState, ErrorState, SkeletonCard, Spinner } from '../components/States'
import { useCategorias } from '../hooks/useConfig'
import { cn } from '../lib/utils'
import { api } from '../services/api'
import type { Artigo } from '../types'

export default function Tips() {
  const [params, setParams] = useSearchParams()
  const categoria = params.get('categoria') ?? ''
  const cats = useCategorias('artigo')
  const [items, setItems] = useState<Artigo[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [more, setMore] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  async function load(p: number) {
    p === 1 ? setLoading(true) : setMore(true)
    setError(null)
    try {
      const res = await api.listArtigos({ categoria, page: p, pageSize: 10 })
      setItems((c) => (p === 1 ? res.items : [...c, ...res.items]))
      setTotal(res.total)
      setPage(p)
    } catch (e) { setError(e as Error) } finally { setLoading(false); setMore(false) }
  }
  useEffect(() => { void load(1) }, [categoria]) // eslint-disable-line react-hooks/exhaustive-deps

  const catById = new Map(cats.data?.map((c) => [c.id, c]))
  const atual = cats.data?.find((c) => c.slug === categoria)

  return (
    <>
      <Seo title={atual ? `${atual.nome} — Dicas de viagem` : 'Dicas de viagem'} description="Dicas para motociclistas, planejamento, segurança na estrada, equipamentos, manutenção e muito mais." />
      <PageHeader title="Dicas de viagem" subtitle="Informações valiosas para a sua próxima aventura." />
      <div className="container-page mt-5">
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Categorias de dicas">
          <button onClick={() => setParams({}, { replace: true })} aria-pressed={!categoria} className={cn('chip', !categoria && 'chip-active')}>Todas</button>
          {cats.data?.map((c) => (
            <button key={c.id} aria-pressed={c.slug === categoria} onClick={() => setParams(c.slug === categoria ? {} : { categoria: c.slug }, { replace: true })}
              className={cn('chip', c.slug === categoria && 'chip-active')}>
              <CategoryIcon name={c.icone} size={15} />{c.nome}
            </button>
          ))}
        </div>

        <div className="mt-5" aria-live="polite">
          {error ? <ErrorState error={error} onRetry={() => load(1)} /> : loading ? (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <SkeletonCard key={i} className="aspect-[4/5]" />)}</div>
          ) : items.length === 0 ? (
            <EmptyState title="Nenhuma dica nesta categoria ainda" text="Novos conteúdos são publicados pela equipe do BoraSamuca." />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">{items.map((a) => <ArticlePostCard key={a.id} a={a} cat={catById.get(a.categoria_id ?? '')} />)}</div>
              {items.length < total && <div className="mt-5 flex justify-center">{more ? <Spinner /> : <button onClick={() => load(page + 1)} className="btn-ghost">Carregar mais dicas</button>}</div>}
            </>
          )}
          <Link to="/explorar" className="group mt-6 flex items-center gap-4 rounded-2xl bg-mata p-5 text-areia-50 shadow-card">
            <IconCompass size={36} />
            <span className="flex-1 text-lg font-bold">Bora descobrir mais?</span>
            <span className="grid h-11 w-11 place-items-center rounded-full bg-sol text-grafite transition group-hover:translate-x-1"><IconArrowRight size={20} /></span>
          </Link>
        </div>
      </div>
    </>
  )
}
