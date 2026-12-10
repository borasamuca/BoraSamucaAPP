import { useState } from 'react'
import { CATEGORY_ICON_KEYS, CategoryIcon } from '../../components/CategoryIcon'
import { IconArrowLeft, IconArrowRight, IconEdit, IconPlus, IconTrash, IconX } from '../../components/Icons'
import { ErrorState, Spinner } from '../../components/States'
import { toast } from '../../components/Toast'
import { cn, slugify, uid } from '../../lib/utils'
import { api } from '../../services/api'
import type { Categoria, CategoriaTipo } from '../../types'
import { Card, Field, StatusBadge } from '../components/Form'
import { afterChange, validateSlug, type Errors } from '../lib'
import { useFresh } from '../useFresh'

export default function CategoriasAdmin() {
  const { data, setData, loading, error, reload } = useFresh(() => api.adminList('categorias'))
  const [tipo, setTipo] = useState<CategoriaTipo>('destino')
  const [edit, setEdit] = useState<Categoria | null>(null)
  const [errors, setErrors] = useState<Errors>({})
  const [busy, setBusy] = useState(false)
  const list = (data ?? []).filter((c) => c.tipo === tipo).sort((a, b) => a.ordem - b.ordem)

  const startNew = () => { setErrors({}); setEdit({ id: uid(), nome: '', slug: '', descricao: '', icone: 'pin', ordem: (list.at(-1)?.ordem ?? 0) + 1, status: 'publicado', tipo }) }

  async function save(c: Categoria, silent = false) {
    const e: Errors = {}
    if (c.nome.trim().length < 2) e.nome = 'Informe o nome.'
    validateSlug(c.slug, e)
    if ((data ?? []).some((x) => x.slug === c.slug && x.tipo === c.tipo && x.id !== c.id)) e.slug = 'Já existe uma categoria com este slug.'
    setErrors(e)
    if (Object.keys(e).length) return false
    setBusy(true)
    try {
      const saved = await api.adminSave('categorias', c)
      setData((cur) => { const arr = [...(cur ?? [])]; const i = arr.findIndex((x) => x.id === c.id); if (i >= 0) arr[i] = saved; else arr.push(saved); return arr })
      afterChange()
      if (!silent) toast('Categoria salva')
      return true
    } catch (x) { toast((x as Error).message); return false } finally { setBusy(false) }
  }

  async function move(i: number, d: number) {
    const j = i + d
    if (j < 0 || j >= list.length) return
    const a = list[i], b = list[j]
    await save({ ...a, ordem: b.ordem }, true)
    await save({ ...b, ordem: a.ordem }, true)
    toast('Ordem atualizada')
  }

  async function remove(c: Categoria) {
    if (!confirm(`Excluir a categoria “${c.nome}”?`)) return
    try { await api.adminDelete('categorias', c.id); setData((cur) => cur?.filter((x) => x.id !== c.id)); afterChange(); toast('Categoria excluída') }
    catch (x) { toast((x as Error).message) }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-mata">Categorias</h1>
        <button onClick={startNew} className="btn-primary"><IconPlus size={17} />Nova categoria</button>
      </div>
      <div className="mt-4 inline-flex rounded-full border border-areia-300 bg-areia-50 p-1" role="tablist">
        {(['destino', 'artigo'] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tipo === t} onClick={() => { setTipo(t); setEdit(null) }}
            className={cn('rounded-full px-4 py-2 text-sm font-semibold', tipo === t ? 'bg-mata text-areia-50' : 'text-mata')}>
            {t === 'destino' ? 'Destinos' : 'Artigos (Dicas)'}
          </button>
        ))}
      </div>

      {edit && (
        <Card className="mt-4" title={data?.some((x) => x.id === edit.id) ? 'Editar categoria' : 'Nova categoria'}
          actions={<button onClick={() => setEdit(null)} aria-label="Fechar" className="grid h-9 w-9 place-items-center rounded-full hover:bg-mata/10"><IconX size={17} /></button>}>
          <form onSubmit={async (e) => { e.preventDefault(); if (await save(edit)) setEdit(null) }} className="grid gap-4 sm:grid-cols-2" noValidate>
            <Field label="Nome" htmlFor="cn" required error={errors.nome}><input id="cn" className="input" value={edit.nome} onChange={(e) => setEdit({ ...edit, nome: e.target.value, slug: data?.some((x) => x.id === edit.id) ? edit.slug : slugify(e.target.value) })} /></Field>
            <Field label="Slug" htmlFor="cs" required error={errors.slug}><input id="cs" className="input" value={edit.slug} onChange={(e) => setEdit({ ...edit, slug: slugify(e.target.value) })} /></Field>
            <Field label="Descrição" htmlFor="cd" className="sm:col-span-2"><input id="cd" className="input" value={edit.descricao ?? ''} onChange={(e) => setEdit({ ...edit, descricao: e.target.value })} /></Field>
            <div className="sm:col-span-2">
              <span className="label">Ícone</span>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Ícone">
                {CATEGORY_ICON_KEYS.map((k) => (
                  <button type="button" key={k} role="radio" aria-checked={edit.icone === k} aria-label={k} title={k} onClick={() => setEdit({ ...edit, icone: k })}
                    className={cn('grid h-12 w-12 place-items-center rounded-xl border transition', edit.icone === k ? 'border-mata bg-mata text-sol' : 'border-areia-300 bg-white text-mata hover:border-mata')}>
                    <CategoryIcon name={k} size={24} />
                  </button>
                ))}
              </div>
            </div>
            <Field label="Status" htmlFor="cst">
              <select id="cst" className="input" value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value as Categoria['status'] })}><option value="publicado">Publicado</option><option value="rascunho">Oculto (rascunho)</option></select>
            </Field>
            <div className="flex items-end justify-end gap-2"><button type="button" onClick={() => setEdit(null)} className="btn-ghost">Cancelar</button><button disabled={busy} className="btn-primary">Salvar</button></div>
          </form>
        </Card>
      )}

      {loading ? <Spinner /> : error ? <ErrorState error={error} onRetry={reload} /> : (
        <ol className="mt-4 space-y-2">
          {list.map((c, i) => (
            <li key={c.id} className="flex items-center gap-3 rounded-2xl bg-white/80 p-3 shadow-sm">
              <span className="w-6 text-center text-xs font-bold text-oliva">{i + 1}</span>
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-mata/10 text-mata"><CategoryIcon name={c.icone} size={22} /></span>
              <div className="min-w-0 flex-1"><p className="font-bold text-mata">{c.nome} <StatusBadge status={c.status} /></p><p className="truncate text-xs text-grafite/60">{c.descricao || c.slug}</p></div>
              <button onClick={() => move(i, -1)} disabled={i === 0} aria-label="Mover para cima" className="grid h-9 w-9 rotate-90 place-items-center rounded-full hover:bg-mata/10 disabled:opacity-30"><IconArrowLeft size={16} /></button>
              <button onClick={() => move(i, 1)} disabled={i === list.length - 1} aria-label="Mover para baixo" className="grid h-9 w-9 rotate-90 place-items-center rounded-full hover:bg-mata/10 disabled:opacity-30"><IconArrowRight size={16} /></button>
              <button onClick={() => { setErrors({}); setEdit(c) }} aria-label="Editar" className="grid h-9 w-9 place-items-center rounded-full text-mata hover:bg-mata/10"><IconEdit size={17} /></button>
              <button onClick={() => remove(c)} aria-label="Excluir" className="grid h-9 w-9 place-items-center rounded-full text-red-700 hover:bg-red-50"><IconTrash size={17} /></button>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
