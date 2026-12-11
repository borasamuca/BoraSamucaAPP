import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { IconEdit, IconEye, IconPlus, IconSearch, IconStar, IconTrash } from '../../components/Icons'
import { ErrorState, Spinner } from '../../components/States'
import { toast } from '../../components/Toast'
import { cn, formatDate, normalize } from '../../lib/utils'
import { isPreviewBuild } from '../../lib/config'
import { api } from '../../services/api'
import type { AdminEntityMap } from '../../services/types'
import { afterChange } from '../lib'
import { useFresh } from '../useFresh'
import { StatusBadge } from './Form'

type Table = 'destinos' | 'rotas' | 'artigos'
type Item = AdminEntityMap[Table]

const CFG: Record<Table, { title: string; singular: string; publicPath: string; name: (x: Item) => string; sub: (x: Item) => string }> = {
  destinos: { title: 'Destinos', singular: 'destino', publicPath: '/destinos/', name: (x) => (x as AdminEntityMap['destinos']).nome, sub: (x) => { const d = x as AdminEntityMap['destinos']; return `${d.cidade}, ${d.estado}` } },
  rotas: { title: 'Rotas', singular: 'rota', publicPath: '/rotas/', name: (x) => (x as AdminEntityMap['rotas']).nome, sub: (x) => { const r = x as AdminEntityMap['rotas']; return `${r.origem} → ${r.destino}` } },
  artigos: { title: 'Artigos', singular: 'artigo', publicPath: '/dicas/', name: (x) => (x as AdminEntityMap['artigos']).titulo, sub: (x) => (x as AdminEntityMap['artigos']).autor },
}

/** Listagem administrativa com busca, filtro de status, publicar/despublicar, destaque e exclusão. */
export function ContentList({ table }: { table: Table }) {
  const cfg = CFG[table]
  const { data, setData, error, loading, reload } = useFresh(() => api.adminList(table), [table])
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const list = useMemo(() => (data ?? [])
    .filter((x) => !status || x.status === status)
    .filter((x) => !q || normalize(cfg.name(x) + ' ' + cfg.sub(x)).includes(normalize(q))), [data, q, status, cfg])

  async function patch(item: Item, change: Partial<Item>, msg: string) {
    try {
      const saved = await api.adminSave(table, { ...item, ...change } as never)
      setData((cur) => cur?.map((x) => (x.id === item.id ? (saved as Item) : x)) as typeof cur)
      afterChange()
      toast(msg)
    } catch (e) { toast((e as Error).message) }
  }
  async function remove(item: Item) {
    if (!confirm(`Excluir “${cfg.name(item)}”? Esta ação não pode ser desfeita.`)) return
    try {
      await api.adminDelete(table, item.id)
      setData((cur) => cur?.filter((x) => x.id !== item.id) as typeof cur)
      afterChange()
      toast('Excluído')
    } catch (e) { toast((e as Error).message) }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-mata">{cfg.title}</h1>
        <Link to={`/admin/${table}/novo`} className="btn-primary"><IconPlus size={17} />Novo {cfg.singular}</Link>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <label className="relative min-w-56 flex-1">
          <span className="sr-only">Buscar</span>
          <IconSearch size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mata" />
          <input className="input pl-9" placeholder="Buscar…" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filtrar por status">
          <option value="">Todos os status</option><option value="publicado">Publicados</option><option value="rascunho">Rascunhos</option>
        </select>
      </div>

      {loading ? <Spinner /> : error ? <div className="mt-4"><ErrorState error={error} onRetry={reload} /></div> : (
        <ul className="mt-4 space-y-2">
          {list.length === 0 && <li className="rounded-2xl bg-white/70 p-6 text-center text-sm text-grafite/60">Nenhum item encontrado.</li>}
          {list.map((x) => {
            const destaque = 'destaque' in x && x.destaque
            return (
              <li key={x.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-white/80 p-3 shadow-sm md:flex-nowrap">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link to={`/admin/${table}/${x.id}`} className="font-bold text-mata hover:underline">{cfg.name(x)}</Link>
                    <StatusBadge status={x.status} />
                    {'demo' in x && x.demo && <span className="rounded-full bg-sol/30 px-2 text-[10px] font-bold uppercase">Demo</span>}
                    {destaque && <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-sol-600"><IconStar size={13} className="fill-sol" />Destaque</span>}
                  </div>
                  <p className="truncate text-xs text-grafite/60">{cfg.sub(x)} · atualizado em {formatDate('data_atualizacao' in x ? x.data_atualizacao : '', true)}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => patch(x, { status: x.status === 'publicado' ? 'rascunho' : 'publicado', ...(table === 'artigos' && x.status !== 'publicado' && !(x as AdminEntityMap['artigos']).data_publicacao ? { data_publicacao: new Date().toISOString() } : {}) } as Partial<Item>, x.status === 'publicado' ? 'Despublicado' : 'Publicado')}
                    className={cn('min-h-9 rounded-full px-3 text-xs font-semibold', x.status === 'publicado' ? 'border border-areia-300 hover:bg-areia-50' : 'bg-mata text-areia-50 hover:bg-mata-700')}>
                    {x.status === 'publicado' ? 'Despublicar' : 'Publicar'}
                  </button>
                  <button onClick={() => patch(x, { destaque: !destaque } as Partial<Item>, destaque ? 'Removido dos destaques' : 'Marcado como destaque')}
                    aria-label={destaque ? 'Remover destaque' : 'Marcar como destaque'} title="Destaque" className="grid h-9 w-9 place-items-center rounded-full hover:bg-sol/20">
                    <IconStar size={17} className={destaque ? 'fill-sol text-sol-600' : 'text-grafite/50'} />
                  </button>
                  {x.status === 'publicado' && (isPreviewBuild
                    ? <Link to={cfg.publicPath + x.slug} aria-label="Ver no site" title="Ver no site" className="grid h-9 w-9 place-items-center rounded-full text-mata hover:bg-mata/10"><IconEye size={17} /></Link>
                    : <a href={cfg.publicPath + x.slug} target="_blank" rel="noopener noreferrer" aria-label="Ver no site" title="Ver no site" className="grid h-9 w-9 place-items-center rounded-full text-mata hover:bg-mata/10"><IconEye size={17} /></a>)}
                  <Link to={`/admin/${table}/${x.id}`} aria-label="Editar" title="Editar" className="grid h-9 w-9 place-items-center rounded-full text-mata hover:bg-mata/10"><IconEdit size={17} /></Link>
                  <button onClick={() => remove(x)} aria-label="Excluir" title="Excluir" className="grid h-9 w-9 place-items-center rounded-full text-red-700 hover:bg-red-50"><IconTrash size={17} /></button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
