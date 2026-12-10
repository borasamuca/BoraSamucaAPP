import { useParams } from 'react-router-dom'
import { ErrorState, Spinner } from '../../components/States'
import { useQuery } from '../../hooks/useQuery'
import { slugify, stripHtml, uid } from '../../lib/utils'
import { api } from '../../services/api'
import type { Artigo } from '../../types'
import { Card, Field, FormActions, Toggle } from '../components/Form'
import { ImageUpload } from '../components/ImageUpload'
import { RichTextEditor } from '../components/RichTextEditor'
import { validateSlug, type Errors } from '../lib'
import { useEntityForm } from '../useEntityForm'

const blank = (): Artigo => ({
  id: uid(), titulo: '', subtitulo: null, slug: '', resumo: '', conteudo: '', imagem_de_capa: null, categoria_id: null,
  autor: 'Equipe BoraSamuca', destaque: false, demo: false, status: 'rascunho', data_publicacao: null, data_atualizacao: new Date().toISOString(),
})

function validate(a: Artigo): Errors {
  const e: Errors = {}
  if (a.titulo.trim().length < 5) e.titulo = 'Informe um título (mínimo 5 caracteres).'
  validateSlug(a.slug, e)
  if (!a.categoria_id) e.categoria_id = 'Selecione uma categoria.'
  if (a.resumo.trim().length < 20) e.resumo = 'Escreva um resumo com pelo menos 20 caracteres.'
  if (a.status === 'publicado' && stripHtml(a.conteudo).length < 100) e.conteudo = 'Para publicar, o conteúdo precisa ter pelo menos 100 caracteres.'
  if (!a.autor.trim()) e.autor = 'Informe o autor.'
  if (a.imagem_de_capa && !a.imagem_de_capa.alt.trim()) e.imagem = 'Descreva a imagem (texto alternativo).'
  return e
}

export default function ArtigoForm() {
  const { id } = useParams()
  const f = useEntityForm('artigos', id, blank, validate)
  const cats = useQuery('admin:cats:artigo', () => api.getCategorias('artigo'))
  if (f.loadError) return <ErrorState error={f.loadError} />
  if (!f.value) return <Spinner />
  const a = f.value
  const withPubDate = (v: Artigo) => (v.status === 'publicado' && !v.data_publicacao ? { ...v, data_publicacao: new Date().toISOString() } : v)

  return (
    <form onSubmit={(e) => f.save(e, withPubDate)} noValidate>
      <h1 className="text-2xl font-extrabold text-mata">{f.isNew ? 'Novo artigo' : `Editar: ${a.titulo}`}</h1>
      {f.errors._form && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">{f.errors._form}</p>}
      <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <Card>
            <div className="grid gap-4">
              <Field label="Título" htmlFor="titulo" required error={f.errors.titulo}>
                <input id="titulo" className="input text-lg font-semibold" value={a.titulo} onChange={(e) => { f.set('titulo', e.target.value); if (f.isNew) f.set('slug', slugify(e.target.value)) }} />
              </Field>
              <Field label="Subtítulo" htmlFor="sub"><input id="sub" className="input" value={a.subtitulo ?? ''} onChange={(e) => f.set('subtitulo', e.target.value || null)} /></Field>
              <Field label="Slug" htmlFor="slug" required error={f.errors.slug} hint={`/dicas/${a.slug || '…'}`}><input id="slug" className="input" value={a.slug} onChange={(e) => f.set('slug', slugify(e.target.value))} /></Field>
              <Field label="Resumo" htmlFor="resumo" required error={f.errors.resumo} hint="Usado nos cards, na busca e na descrição para mecanismos de busca.">
                <textarea id="resumo" rows={2} className="input" value={a.resumo} onChange={(e) => f.set('resumo', e.target.value)} />
              </Field>
              <Field label="Conteúdo" error={f.errors.conteudo}>
                <RichTextEditor value={a.conteudo} onChange={(v) => f.set('conteudo', v)} />
              </Field>
            </div>
          </Card>
        </div>
        <div className="space-y-5">
          <Card title="Publicação">
            <Field label="Status" htmlFor="status">
              <select id="status" className="input" value={a.status} onChange={(e) => f.set('status', e.target.value as Artigo['status'])}><option value="rascunho">Rascunho</option><option value="publicado">Publicado</option></select>
            </Field>
            <Field label="Data de publicação" htmlFor="pub" className="mt-3" hint="Preenchida automaticamente ao publicar.">
              <input id="pub" type="date" className="input" value={a.data_publicacao?.slice(0, 10) ?? ''} onChange={(e) => f.set('data_publicacao', e.target.value ? new Date(e.target.value + 'T12:00:00').toISOString() : null)} />
            </Field>
            <div className="mt-2"><Toggle id="dest" checked={a.destaque} onChange={(v) => f.set('destaque', v)} label="Destaque" /></div>
            <Toggle id="demo" checked={a.demo} onChange={(v) => f.set('demo', v)} label="Marcar como demonstração" />
          </Card>
          <Card title="Organização">
            <Field label="Categoria" htmlFor="cat" required error={f.errors.categoria_id}>
              <select id="cat" className="input" value={a.categoria_id ?? ''} onChange={(e) => f.set('categoria_id', e.target.value || null)}>
                <option value="">Selecione…</option>{cats.data?.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
            </Field>
            <Field label="Autor" htmlFor="autor" required error={f.errors.autor} className="mt-3"><input id="autor" className="input" value={a.autor} onChange={(e) => f.set('autor', e.target.value)} /></Field>
          </Card>
          <Card title="Imagem de capa"><Field label="Capa" error={f.errors.imagem}><ImageUpload value={a.imagem_de_capa} onChange={(v) => f.set('imagem_de_capa', v)} folder="artigos" label="Imagem de capa" /></Field></Card>
        </div>
      </div>
      <FormActions saving={f.saving} onCancel={f.cancel} dirty={f.dirty} />
    </form>
  )
}
