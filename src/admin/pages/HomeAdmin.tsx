import { useEffect, useState } from 'react'
import { IconArrowLeft, IconArrowRight, IconStar } from '../../components/Icons'
import { ErrorState, Spinner } from '../../components/States'
import { toast } from '../../components/Toast'
import { cn } from '../../lib/utils'
import { api } from '../../services/api'
import type { Configuracoes, Destino } from '../../types'
import { Card } from '../components/Form'
import { afterChange } from '../lib'
import { useFresh } from '../useFresh'

/** Escolhe quais destinos, rotas e artigos aparecem nas seções de destaque da página inicial. */
export default function HomeAdmin() {
  const all = useFresh(async () => {
    const [destinos, rotas, artigos, cfg] = await Promise.all([api.adminList('destinos'), api.adminList('rotas'), api.adminList('artigos'), api.getConfig()])
    return { destinos, rotas, artigos, cfg }
  })
  const [featured, setFeatured] = useState<Destino[]>([])
  const [cfg, setCfg] = useState<Configuracoes | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!all.data) return
    setFeatured(all.data.destinos.filter((d) => d.destaque).sort((a, b) => a.destaque_ordem - b.destaque_ordem))
    setCfg(all.data.cfg)
  }, [all.data])

  if (all.loading) return <Spinner />
  if (all.error || !all.data || !cfg) return <ErrorState error={all.error} onRetry={all.reload} />
  const pub = <T extends { status: string }>(a: T[]) => a.filter((x) => x.status === 'publicado')

  const toggleDest = (d: Destino) => setFeatured((f) => (f.some((x) => x.id === d.id) ? f.filter((x) => x.id !== d.id) : [...f, d]))
  const moveDest = (i: number, dir: number) => setFeatured((f) => { const a = [...f]; const j = i + dir; if (j < 0 || j >= a.length) return a; [a[i], a[j]] = [a[j], a[i]]; return a })
  const toggleId = (k: 'home_artigos' | 'home_rotas', id: string) => setCfg((c) => c && ({ ...c, [k]: c[k].includes(id) ? c[k].filter((x) => x !== id) : [...c[k], id] }))

  async function save() {
    setSaving(true)
    try {
      const ids = new Set(featured.map((f) => f.id))
      const changes = all.data!.destinos.filter((d) => d.destaque !== ids.has(d.id) || (ids.has(d.id) && d.destaque_ordem !== featured.findIndex((f) => f.id === d.id) + 1))
      for (const d of changes) await api.adminSave('destinos', { ...d, destaque: ids.has(d.id), destaque_ordem: ids.has(d.id) ? featured.findIndex((f) => f.id === d.id) + 1 : 0 })
      await api.saveConfig(cfg!)
      afterChange()
      toast('Página inicial atualizada')
      await all.reload()
    } catch (e) { toast((e as Error).message) } finally { setSaving(false) }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-extrabold text-mata">Página inicial</h1><p className="text-sm text-grafite/70">Escolha o que aparece em destaque. Apenas conteúdos publicados aparecem no site.</p></div>
        <button onClick={save} disabled={saving} className="btn-primary">{saving ? 'Salvando…' : 'Salvar alterações'}</button>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card title={`Em destaque (${featured.length})`}>
          {featured.length === 0 && <p className="text-sm text-grafite/60">Nenhum destino em destaque.</p>}
          <ol className="space-y-2">
            {featured.map((d, i) => (
              <li key={d.id} className="flex items-center gap-2 rounded-xl bg-sol/15 px-3 py-2">
                <span className="w-5 text-xs font-bold">{i + 1}</span>
                <span className="flex-1 text-sm font-semibold">{d.nome}{d.status !== 'publicado' && <span className="ml-1 text-xs text-grafite/50">(rascunho)</span>}</span>
                <button onClick={() => moveDest(i, -1)} aria-label="Subir" className="grid h-8 w-8 rotate-90 place-items-center rounded-full hover:bg-white"><IconArrowLeft size={15} /></button>
                <button onClick={() => moveDest(i, 1)} aria-label="Descer" className="grid h-8 w-8 rotate-90 place-items-center rounded-full hover:bg-white"><IconArrowRight size={15} /></button>
                <button onClick={() => toggleDest(d)} className="text-xs font-semibold text-red-700 hover:underline">Remover</button>
              </li>
            ))}
          </ol>
          <h3 className="mb-2 mt-5 text-xs font-bold uppercase tracking-wide text-oliva">Adicionar destinos publicados</h3>
          <ul className="max-h-72 space-y-1 overflow-y-auto">
            {pub(all.data.destinos).filter((d) => !featured.some((f) => f.id === d.id)).map((d) => (
              <li key={d.id}><button onClick={() => toggleDest(d)} className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm hover:bg-mata/5"><IconStar size={15} className="text-oliva" />{d.nome} <span className="text-xs text-grafite/50">{d.cidade}, {d.estado}</span></button></li>
            ))}
          </ul>
        </Card>
        <div className="space-y-5">
          <Picker title="Rotas para explorar" hint="Sem seleção, o site mostra as rotas publicadas." items={pub(all.data.rotas).map((r) => ({ id: r.id, label: r.nome }))} selected={cfg.home_rotas} onToggle={(id) => toggleId('home_rotas', id)} />
          <Picker title="Dicas de viagem em destaque" hint="Completadas pelos artigos mais recentes." items={pub(all.data.artigos).map((a) => ({ id: a.id, label: a.titulo }))} selected={cfg.home_artigos} onToggle={(id) => toggleId('home_artigos', id)} />
        </div>
      </div>
    </div>
  )
}

function Picker({ title, hint, items, selected, onToggle }: { title: string; hint: string; items: { id: string; label: string }[]; selected: string[]; onToggle: (id: string) => void }) {
  return (
    <Card title={title}>
      <p className="-mt-2 mb-3 text-xs text-grafite/60">{hint}</p>
      <ul className="max-h-64 space-y-1 overflow-y-auto">
        {items.map((it) => {
          const on = selected.includes(it.id)
          return (
            <li key={it.id}>
              <label className={cn('flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 text-sm', on && 'bg-sol/15 font-semibold')}>
                <input type="checkbox" checked={on} onChange={() => onToggle(it.id)} className="h-4 w-4 accent-[#1E3A2E]" />
                {it.label}{on && <span className="ml-auto text-xs text-oliva">#{selected.indexOf(it.id) + 1}</span>}
              </label>
            </li>
          )
        })}
        {items.length === 0 && <li className="text-sm text-grafite/60">Nenhum item publicado.</li>}
      </ul>
    </Card>
  )
}
