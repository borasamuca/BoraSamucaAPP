import { useParams } from 'react-router-dom'
import { ErrorState, Spinner } from '../../components/States'
import { useQuery } from '../../hooks/useQuery'
import { slugify, uid, UFS } from '../../lib/utils'
import { INFO_FIELDS } from '../../pages/DestinationDetail'
import { api } from '../../services/api'
import type { Destino } from '../../types'
import { Card, Field, FormActions, TagsInput, Toggle } from '../components/Form'
import { GalleryUpload, ImageUpload } from '../components/ImageUpload'
import { LocationPicker } from '../components/LocationPicker'
import { validateCoord, validateSlug, validateUF, type Errors } from '../lib'
import { useEntityForm } from '../useEntityForm'

const blank = (): Destino => {
  const now = new Date().toISOString()
  return {
    id: uid(), nome: '', slug: '', descricao: '', resumo: '', cidade: '', estado: 'MA', pais: 'Brasil', latitude: null, longitude: null,
    endereco: null, categoria_id: null, experiencias: [], imagem_principal: null, galeria: [], informacoes_uteis: {}, destaque: false,
    destaque_ordem: 0, demo: false, status: 'rascunho', data_criacao: now, data_atualizacao: now, info_verificada_em: null,
  }
}

function validate(d: Destino): Errors {
  const e: Errors = {}
  if (d.nome.trim().length < 3) e.nome = 'Informe o nome do destino (mínimo 3 caracteres).'
  validateSlug(d.slug, e)
  if (!d.cidade.trim()) e.cidade = 'Informe a cidade.'
  validateUF(d.estado, e)
  if (!d.categoria_id) e.categoria_id = 'Selecione uma categoria.'
  if (d.resumo.trim().length < 20) e.resumo = 'Escreva um resumo com pelo menos 20 caracteres.'
  else if (d.resumo.length > 220) e.resumo = 'O resumo deve ter no máximo 220 caracteres.'
  if (d.status === 'publicado' && d.descricao.trim().length < 50) e.descricao = 'Para publicar, escreva uma descrição com pelo menos 50 caracteres.'
  validateCoord(d.latitude != null && d.longitude != null ? { lat: d.latitude, lng: d.longitude } : null, e, 'local')
  if (d.imagem_principal && !d.imagem_principal.alt.trim()) e.imagem = 'Descreva a imagem principal (texto alternativo).'
  return e
}

export default function DestinoForm() {
  const { id } = useParams()
  const f = useEntityForm('destinos', id, blank, validate)
  const cats = useQuery('admin:cats:destino', () => api.getCategorias('destino'))
  if (f.loadError) return <ErrorState error={f.loadError} />
  if (!f.value) return <Spinner />
  const d = f.value
  const info = (k: keyof Destino['informacoes_uteis'], v: string) => f.set('informacoes_uteis', { ...d.informacoes_uteis, [k]: v })

  return (
    <form onSubmit={f.save} noValidate>
      <h1 className="text-2xl font-extrabold text-mata">{f.isNew ? 'Novo destino' : `Editar: ${d.nome}`}</h1>
      {f.errors._form && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">{f.errors._form}</p>}
      <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <Card title="Informações principais">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nome" htmlFor="nome" required error={f.errors.nome} className="sm:col-span-2">
                <input id="nome" className="input" value={d.nome} onChange={(e) => { f.set('nome', e.target.value); if (f.isNew) f.set('slug', slugify(e.target.value)) }} />
              </Field>
              <Field label="Endereço da página (slug)" htmlFor="slug" required error={f.errors.slug} hint={`/destinos/${d.slug || '…'}`} className="sm:col-span-2">
                <input id="slug" className="input" value={d.slug} onChange={(e) => f.set('slug', slugify(e.target.value))} />
              </Field>
              <Field label="Cidade" htmlFor="cidade" required error={f.errors.cidade}><input id="cidade" className="input" value={d.cidade} onChange={(e) => f.set('cidade', e.target.value)} /></Field>
              <Field label="Estado" htmlFor="uf" required error={f.errors.estado}>
                <select id="uf" className="input" value={d.estado} onChange={(e) => f.set('estado', e.target.value)}>
                  {Object.entries(UFS).map(([uf, n]) => <option key={uf} value={uf}>{n} ({uf})</option>)}
                </select>
              </Field>
              <Field label="País" htmlFor="pais"><input id="pais" className="input" value={d.pais} onChange={(e) => f.set('pais', e.target.value)} /></Field>
              <Field label="Categoria" htmlFor="cat" required error={f.errors.categoria_id}>
                <select id="cat" className="input" value={d.categoria_id ?? ''} onChange={(e) => f.set('categoria_id', e.target.value || null)}>
                  <option value="">Selecione…</option>
                  {cats.data?.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
                </select>
              </Field>
              <Field label="Tipos de experiência" htmlFor="exp" hint="Separe por vírgulas. Ex.: natureza, trilhas, banho de rio" className="sm:col-span-2">
                <TagsInput id="exp" value={d.experiencias} onChange={(v) => f.set('experiencias', v)} />
              </Field>
              <Field label="Resumo" htmlFor="resumo" required error={f.errors.resumo} hint={`${d.resumo.length}/220 · aparece nos cards e nos resultados de busca`} className="sm:col-span-2">
                <textarea id="resumo" rows={2} className="input" value={d.resumo} onChange={(e) => f.set('resumo', e.target.value)} />
              </Field>
              <Field label="Descrição completa" htmlFor="desc" error={f.errors.descricao} hint="Separe parágrafos com uma linha em branco. Não publique informações sem verificação." className="sm:col-span-2">
                <textarea id="desc" rows={8} className="input" value={d.descricao} onChange={(e) => f.set('descricao', e.target.value)} />
              </Field>
            </div>
          </Card>

          <Card title="Imagens">
            <Field label="Imagem principal" error={f.errors.imagem}>
              <ImageUpload value={d.imagem_principal} onChange={(v) => f.set('imagem_principal', v)} folder="destinos" />
            </Field>
            <div className="mt-5"><span className="label">Galeria de fotografias</span>
              <GalleryUpload value={d.galeria} onChange={(v) => f.set('galeria', v)} folder="destinos" />
            </div>
          </Card>

          <Card title="Informações úteis">
            <p className="-mt-2 mb-4 text-xs text-grafite/60">Todos os campos são opcionais e só aparecem no site quando preenchidos. Cadastre apenas informações verificadas.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {INFO_FIELDS.map(({ key, label }) => (
                <Field key={key} label={label} htmlFor={'i-' + key}>
                  <textarea id={'i-' + key} rows={2} className="input" value={d.informacoes_uteis[key] ?? ''} onChange={(e) => info(key, e.target.value)} />
                </Field>
              ))}
            </div>
            <Field label="Data da verificação das informações" htmlFor="verif" className="mt-4 max-w-xs" hint="Exibida no site como data da última verificação.">
              <input id="verif" type="date" className="input" value={d.info_verificada_em?.slice(0, 10) ?? ''} onChange={(e) => f.set('info_verificada_em', e.target.value || null)} />
            </Field>
          </Card>
        </div>

        <div className="space-y-5">
          <Card title="Publicação">
            <Field label="Status" htmlFor="status">
              <select id="status" className="input" value={d.status} onChange={(e) => f.set('status', e.target.value as Destino['status'])}>
                <option value="rascunho">Rascunho</option><option value="publicado">Publicado</option>
              </select>
            </Field>
            <div className="mt-3"><Toggle id="dest" checked={d.destaque} onChange={(v) => f.set('destaque', v)} label="Destaque na página inicial" /></div>
            {d.destaque && (
              <Field label="Ordem no destaque" htmlFor="ord" className="mt-2"><input id="ord" type="number" min={0} className="input" value={d.destaque_ordem} onChange={(e) => f.set('destaque_ordem', Number(e.target.value))} /></Field>
            )}
            <div className="mt-1"><Toggle id="demo" checked={d.demo} onChange={(v) => f.set('demo', v)} label="Marcar como demonstração" /></div>
          </Card>
          <Card title="Localização geográfica">
            <Field label="Endereço ou referência" htmlFor="end" className="mb-3"><input id="end" className="input" value={d.endereco ?? ''} onChange={(e) => f.set('endereco', e.target.value || null)} /></Field>
            <LocationPicker error={f.errors.local}
              value={d.latitude != null && d.longitude != null ? { lat: d.latitude, lng: d.longitude } : null}
              onChange={(c) => { f.set('latitude', c?.lat ?? null); f.set('longitude', c?.lng ?? null) }} />
          </Card>
        </div>
      </div>
      <FormActions saving={f.saving} onCancel={f.cancel} dirty={f.dirty} />
    </form>
  )
}
