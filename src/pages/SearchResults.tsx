import { Link, useSearchParams } from 'react-router-dom'
import { CategoryIcon } from '../components/CategoryIcon'
import { IconChevronRight } from '../components/Icons'
import { SearchBox } from '../components/SearchBox'
import { Seo } from '../components/Seo'
import { EmptyState, ErrorState, Spinner } from '../components/States'
import { useQuery } from '../hooks/useQuery'
import { KIND_LABEL, searchAll, type ResultKind } from '../lib/search'
import { cn } from '../lib/utils'

const ORDER: ResultKind[] = ['destino', 'rota', 'cidade', 'estado', 'artigo', 'categoria']
const GROUP_TITLE: Record<ResultKind, string> = { destino: 'Destinos', rota: 'Rotas', cidade: 'Cidades', estado: 'Estados', artigo: 'Dicas e artigos', categoria: 'Categorias' }

export default function SearchResults() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const tipo = (params.get('tipo') as ResultKind) || ''
  const { data, loading, error, reload } = useQuery(q ? `busca:${q}` : null, () => searchAll(q, 80))
  const results = data ?? []
  const counts = ORDER.map((k) => ({ k, n: results.filter((r) => r.kind === k).length })).filter((c) => c.n)
  const shown = tipo ? results.filter((r) => r.kind === tipo) : results

  return (
    <>
      <Seo title={q ? `Busca: ${q}` : 'Buscar'} noindex />
      <div className="container-page pt-6 md:pt-10">
        <h1 className="sr-only">Resultados da busca</h1>
        <SearchBox initial={q} autoFocus={!q} />
        {!q ? (
          <p className="mt-6 text-sm text-grafite/70">Digite o nome de um destino, cidade, estado, rota ou assunto.</p>
        ) : loading ? <Spinner label="Buscando…" /> : error ? <div className="mt-6"><ErrorState error={error} onRetry={reload} /></div> : results.length === 0 ? (
          <div className="mt-6"><EmptyState title={`Nada encontrado para “${q}”`} text="Confira a grafia ou tente um termo mais geral, como o nome da cidade ou do estado." action={{ to: '/explorar', label: 'Explorar destinos' }} /></div>
        ) : (
          <>
            <p className="mt-5 text-sm text-grafite/70" aria-live="polite">{results.length} resultado{results.length > 1 ? 's' : ''} para “<strong>{q}</strong>”</p>
            <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0" role="group" aria-label="Filtrar por tipo">
              <button onClick={() => setParams({ q }, { replace: true })} aria-pressed={!tipo} className={cn('chip', !tipo && 'chip-active')}>Tudo</button>
              {counts.map(({ k, n }) => (
                <button key={k} aria-pressed={tipo === k} onClick={() => setParams({ q, tipo: k }, { replace: true })} className={cn('chip', tipo === k && 'chip-active')}>{GROUP_TITLE[k]} ({n})</button>
              ))}
            </div>
            <div className="mt-5 max-w-3xl space-y-6">
              {ORDER.map((k) => {
                const group = shown.filter((r) => r.kind === k)
                if (!group.length) return null
                return (
                  <section key={k} aria-label={GROUP_TITLE[k]}>
                    <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-oliva">{GROUP_TITLE[k]}</h2>
                    <ul className="divide-y divide-areia-300 overflow-hidden rounded-2xl bg-areia-50 shadow-card">
                      {group.map((r) => (
                        <li key={r.kind + r.id}>
                          <Link to={r.href} className="flex min-h-16 items-center gap-3 px-4 py-3 hover:bg-mata/5">
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-mata/10 text-mata"><CategoryIcon name={r.icon ?? 'pin'} size={20} /></span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate font-semibold">{r.title}</span>
                              <span className="block truncate text-xs text-grafite/60">{KIND_LABEL[r.kind]} · {r.subtitle}</span>
                            </span>
                            <IconChevronRight size={18} className="text-oliva" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                )
              })}
            </div>
          </>
        )}
      </div>
    </>
  )
}
