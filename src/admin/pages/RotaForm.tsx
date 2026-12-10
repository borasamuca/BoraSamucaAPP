import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { IconPlus, IconTrash } from '../../components/Icons'
import { MapView } from '../../components/MapView'
import { ErrorState, Spinner } from '../../components/States'
import { cn, slugify, uid, UFS } from '../../lib/utils'
import { PARADA_LABEL } from '../../pages/RouteDetail'
import type { Coordenada, PontoParada, Rota, TipoParada } from '../../types'
import { Card, Field, FormActions, Toggle } from '../components/Form'
import { ImageUpload } from '../components/ImageUpload'
import { LocationPicker } from '../components/LocationPicker'
import { validateCoord, validateSlug, validateUF, type Errors } from '../lib'
import { useEntityForm } from '../useEntityForm'

const blank = (): Rota => {
  const now = new Date().toISOString()
  return {
    id: uid(), nome: '', slug: '', descricao: '', origem: '', destino: '', origem_coord: null, destino_coord: null, distancia_km: null,
    duracao_estimada: null, estado: 'MA', regiao: null, tipo_de_percurso: null, experiencia: null, condicoes_estrada: null,
    condicoes_atualizadas_em: null, recomendacoes: null, pontos_de_parada: [], imagem: null, coordenadas: [], destaque: false, demo: false,
    status: 'rascunho', data_criacao: now, data_atualizacao: now,
  }
}

function validate(r: Rota): Errors {
  const e: Errors = {}
  if (r.nome.trim().length < 3) e.nome = 'Informe o nome da rota.'
  validateSlug(r.slug, e)
  if (!r.origem.trim()) e.origem = 'Informe a origem.'
  if (!r.destino.trim()) e.destino = 'Informe o destino.'
  validateUF(r.estado, e)
  if (r.distancia_km != null && (r.distancia_km <= 0 || r.distancia_km > 10000)) e.distancia_km = 'Distância inválida.'
  if (r.condicoes_estrada && !r.condicoes_atualizadas_em) e.condicoes_atualizadas_em = 'Informe a data da informação sobre as condições.'
  validateCoord(r.origem_coord, e, 'origem_coord')
  validateCoord(r.destino_coord, e, 'destino_coord')
  r.pontos_de_parada.forEach((p, i) => { if (!p.nome.trim()) e['parada' + i] = 'Informe o nome do ponto.' })
  if (r.imagem && !r.imagem.alt.trim()) e.imagem = 'Descreva a imagem (texto alternativo).'
  if (r.status === 'publicado' && r.descricao.trim().length < 30) e.descricao = 'Para publicar, escreva uma descrição com pelo menos 30 caracteres.'
  return e
}

const TIPOS: TipoParada[] = ['interesse', 'abastecimento', 'alimentacao', 'parada']

export default function RotaForm() {
  const { id } = useParams()
  const f = useEntityForm('rotas', id, blank, validate)
  const [drawing, setDrawing] = useState(false)
  if (f.loadError) return <ErrorState error={f.loadError} />
  if (!f.value) return <Spinner />
  const r = f.value
  const setStop = (i: number, p: Partial<PontoParada>) => f.set('pontos_de_parada', r.pontos_de_parada.map((x, k) => (k === i ? { ...x, ...p } : x)))
  const traceText = r.coordenadas.map((c) => `${c.lat}, ${c.lng}`).join('\n')
  const parseTrace = (t: string): Coordenada[] => t.split('\n').map((l) => l.split(',').map((n) => Number(n.trim())))
    .filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b)).map(([lat, lng]) => ({ lat, lng }))

  return (
    <form onSubmit={f.save} noValidate>
      <h1 className="text-2xl font-extrabold text-mata">{f.isNew ? 'Nova rota' : `Editar: ${r.nome}`}</h1>
      {f.errors._form && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">{f.errors._form}</p>}
      <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <Card title="Informações da rota">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nome" htmlFor="nome" required error={f.errors.nome} className="sm:col-span-2">
                <input id="nome" className="input" value={r.nome} onChange={(e) => { f.set('nome', e.target.value); if (f.isNew) f.set('slug', slugify(e.target.value)) }} />
              </Field>
              <Field label="Slug" htmlFor="slug" required error={f.errors.slug} hint={`/rotas/${r.slug || '…'}`} className="sm:col-span-2">
                <input id="slug" className="input" value={r.slug} onChange={(e) => f.set('slug', slugify(e.target.value))} />
              </Field>
              <Field label="Origem" htmlFor="origem" required error={f.errors.origem}><input id="origem" className="input" placeholder="Cidade, UF" value={r.origem} onChange={(e) => f.set('origem', e.target.value)} /></Field>
              <Field label="Destino" htmlFor="destino" required error={f.errors.destino}><input id="destino" className="input" placeholder="Cidade, UF" value={r.destino} onChange={(e) => f.set('destino', e.target.value)} /></Field>
              <Field label="Estado" htmlFor="uf" required error={f.errors.estado}>
                <select id="uf" className="input" value={r.estado} onChange={(e) => f.set('estado', e.target.value)}>{Object.entries(UFS).map(([uf, n]) => <option key={uf} value={uf}>{n} ({uf})</option>)}</select>
              </Field>
              <Field label="Região" htmlFor="regiao" hint="Ex.: Norte maranhense"><input id="regiao" className="input" value={r.regiao ?? ''} onChange={(e) => f.set('regiao', e.target.value || null)} /></Field>
              <Field label="Distância (km)" htmlFor="dist" error={f.errors.distancia_km} hint="Deixe vazio se não tiver sido verificada.">
                <input id="dist" type="number" min={0} step="0.1" className="input" value={r.distancia_km ?? ''} onChange={(e) => f.set('distancia_km', e.target.value === '' ? null : Number(e.target.value))} />
              </Field>
              <Field label="Tempo estimado" htmlFor="dur" hint="Ex.: 4 h 30 min"><input id="dur" className="input" value={r.duracao_estimada ?? ''} onChange={(e) => f.set('duracao_estimada', e.target.value || null)} /></Field>
              <Field label="Tipo de percurso / estrada" htmlFor="tipo" hint="Ex.: asfalto, misto, terra">
                <input id="tipo" className="input" list="tipos-percurso" value={r.tipo_de_percurso ?? ''} onChange={(e) => f.set('tipo_de_percurso', e.target.value || null)} />
                <datalist id="tipos-percurso"><option value="asfalto" /><option value="misto" /><option value="terra" /><option value="areia" /></datalist>
              </Field>
              <Field label="Experiência" htmlFor="exp" hint="Ex.: Litoral e dunas, Serra, Sertão"><input id="exp" className="input" value={r.experiencia ?? ''} onChange={(e) => f.set('experiencia', e.target.value || null)} /></Field>
              <Field label="Descrição" htmlFor="desc" error={f.errors.descricao} className="sm:col-span-2"><textarea id="desc" rows={6} className="input" value={r.descricao} onChange={(e) => f.set('descricao', e.target.value)} /></Field>
            </div>
          </Card>

          <Card title="Condições e recomendações">
            <div className="grid gap-4 sm:grid-cols-[1fr_200px]">
              <Field label="Condições conhecidas da estrada" htmlFor="cond" hint="Somente informações verificadas. Deixe vazio se não houver."><textarea id="cond" rows={3} className="input" value={r.condicoes_estrada ?? ''} onChange={(e) => f.set('condicoes_estrada', e.target.value || null)} /></Field>
              <Field label="Data da informação" htmlFor="condData" error={f.errors.condicoes_atualizadas_em}><input id="condData" type="date" className="input" value={r.condicoes_atualizadas_em?.slice(0, 10) ?? ''} onChange={(e) => f.set('condicoes_atualizadas_em', e.target.value || null)} /></Field>
              <Field label="Recomendações" htmlFor="rec" className="sm:col-span-2"><textarea id="rec" rows={3} className="input" value={r.recomendacoes ?? ''} onChange={(e) => f.set('recomendacoes', e.target.value || null)} /></Field>
            </div>
          </Card>

          <Card title="Pontos de parada" actions={
            <button type="button" onClick={() => f.set('pontos_de_parada', [...r.pontos_de_parada, { nome: '', tipo: 'parada', descricao: '', latitude: null, longitude: null }])} className="btn-ghost min-h-9 px-3 py-1 text-xs"><IconPlus size={15} />Adicionar</button>
          }>
            {r.pontos_de_parada.length === 0 && <p className="text-sm text-grafite/60">Nenhum ponto cadastrado. Adicione pontos de interesse, abastecimento, alimentação ou parada.</p>}
            <ol className="space-y-3">
              {r.pontos_de_parada.map((p, i) => (
                <li key={i} className="rounded-xl border border-areia-300 bg-areia-50 p-3">
                  <div className="grid gap-3 sm:grid-cols-[1fr_180px_auto]">
                    <Field label={`Ponto ${i + 1}`} htmlFor={'pn' + i} error={f.errors['parada' + i]}><input id={'pn' + i} className="input" value={p.nome} onChange={(e) => setStop(i, { nome: e.target.value })} /></Field>
                    <Field label="Tipo" htmlFor={'pt' + i}>
                      <select id={'pt' + i} className="input" value={p.tipo} onChange={(e) => setStop(i, { tipo: e.target.value as TipoParada })}>{TIPOS.map((t) => <option key={t} value={t}>{PARADA_LABEL[t]}</option>)}</select>
                    </Field>
                    <button type="button" onClick={() => f.set('pontos_de_parada', r.pontos_de_parada.filter((_, k) => k !== i))} aria-label="Remover ponto" className="grid h-11 w-11 place-items-center self-end rounded-full text-red-700 hover:bg-red-50"><IconTrash size={17} /></button>
                    <Field label="Descrição" htmlFor={'pd' + i} className="sm:col-span-3"><input id={'pd' + i} className="input" value={p.descricao ?? ''} onChange={(e) => setStop(i, { descricao: e.target.value })} /></Field>
                    <div className="grid grid-cols-2 gap-3 sm:col-span-3">
                      <Field label="Latitude" htmlFor={'plat' + i}><input id={'plat' + i} className="input" inputMode="decimal" value={p.latitude ?? ''} onChange={(e) => setStop(i, { latitude: e.target.value === '' ? null : Number(e.target.value.replace(',', '.')) })} /></Field>
                      <Field label="Longitude" htmlFor={'plng' + i}><input id={'plng' + i} className="input" inputMode="decimal" value={p.longitude ?? ''} onChange={(e) => setStop(i, { longitude: e.target.value === '' ? null : Number(e.target.value.replace(',', '.')) })} /></Field>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </Card>

          <Card title="Traçado da rota (opcional)" actions={
            <button type="button" onClick={() => setDrawing((d) => !d)} className={cn('btn min-h-9 px-3 py-1 text-xs', drawing ? 'bg-sol text-grafite' : 'btn-ghost')}>{drawing ? 'Concluir desenho' : 'Desenhar no mapa'}</button>
          }>
            <p className="-mt-2 mb-3 text-xs text-grafite/60">Sem traçado, o site mostra uma linha pontilhada de referência entre origem e destino. {drawing && <strong>Clique no mapa para adicionar pontos em sequência.</strong>}</p>
            <MapView className="h-72 rounded-xl" label="Traçado da rota"
              lines={r.coordenadas.length > 1 ? [{ points: r.coordenadas }] : []}
              pins={[...(r.origem_coord ? [{ id: 'o', ...r.origem_coord, label: 'Origem', tone: 'mata' as const }] : []), ...(r.destino_coord ? [{ id: 'd', ...r.destino_coord, label: 'Destino' }] : [])]}
              fit={[...r.coordenadas, ...[r.origem_coord, r.destino_coord].filter((c): c is Coordenada => !!c)]}
              onMapClick={drawing ? (c) => f.set('coordenadas', [...r.coordenadas, { lat: +c.lat.toFixed(5), lng: +c.lng.toFixed(5) }]) : undefined} />
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" disabled={!r.coordenadas.length} onClick={() => f.set('coordenadas', r.coordenadas.slice(0, -1))} className="btn-ghost min-h-9 px-3 py-1 text-xs">Desfazer último ponto</button>
              <button type="button" disabled={!r.coordenadas.length} onClick={() => f.set('coordenadas', [])} className="btn-ghost min-h-9 px-3 py-1 text-xs">Limpar traçado</button>
            </div>
            <Field label="Coordenadas (uma por linha: latitude, longitude)" htmlFor="trace" className="mt-3">
              <textarea id="trace" key={traceText} rows={4} className="input font-mono text-xs" defaultValue={traceText} onBlur={(e) => f.set('coordenadas', parseTrace(e.target.value))} />
            </Field>
          </Card>
        </div>

        <div className="space-y-5">
          <Card title="Publicação">
            <Field label="Status" htmlFor="status">
              <select id="status" className="input" value={r.status} onChange={(e) => f.set('status', e.target.value as Rota['status'])}><option value="rascunho">Rascunho</option><option value="publicado">Publicado</option></select>
            </Field>
            <div className="mt-2"><Toggle id="dest" checked={r.destaque} onChange={(v) => f.set('destaque', v)} label="Destaque" /></div>
            <Toggle id="demo" checked={r.demo} onChange={(v) => f.set('demo', v)} label="Marcar como demonstração" />
          </Card>
          <Card title="Imagem de capa">
            <Field label="Capa" error={f.errors.imagem}><ImageUpload value={r.imagem} onChange={(v) => f.set('imagem', v)} folder="rotas" label="Imagem de capa" /></Field>
          </Card>
          <Card title="Coordenadas da origem"><LocationPicker value={r.origem_coord} onChange={(c) => f.set('origem_coord', c)} error={f.errors.origem_coord} /></Card>
          <Card title="Coordenadas do destino"><LocationPicker value={r.destino_coord} onChange={(c) => f.set('destino_coord', c)} error={f.errors.destino_coord} /></Card>
        </div>
      </div>
      <FormActions saving={f.saving} onCancel={f.cancel} dirty={f.dirty} />
    </form>
  )
}
