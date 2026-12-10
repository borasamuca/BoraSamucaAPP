import { useEffect, useState } from 'react'
import { ErrorState, Spinner } from '../../components/States'
import { toast } from '../../components/Toast'
import { api } from '../../services/api'
import type { Configuracoes } from '../../types'
import { Card, Field } from '../components/Form'
import { ImageUpload } from '../components/ImageUpload'
import { RichTextEditor } from '../components/RichTextEditor'
import { afterChange, focusFirstError, type Errors } from '../lib'
import { useFresh } from '../useFresh'

const URL_RE = /^https:\/\/\S+$/

export default function ConfigAdmin() {
  const q = useFresh(() => api.getConfig())
  const [c, setC] = useState<Configuracoes | null>(null)
  const [errors, setErrors] = useState<Errors>({})
  const [saving, setSaving] = useState(false)
  useEffect(() => { if (q.data) setC(q.data) }, [q.data])
  if (q.loading) return <Spinner />
  if (q.error || !c) return <ErrorState error={q.error} onRetry={q.reload} />

  const set = <K extends keyof Configuracoes>(k: K, v: Configuracoes[K]) => setC({ ...c, [k]: v })
  const social = (k: keyof Configuracoes['redes_sociais'], v: string) => set('redes_sociais', { ...c.redes_sociais, [k]: v.trim() || undefined })
  const contact = (k: keyof Configuracoes['informacoes_de_contato'], v: string) => set('informacoes_de_contato', { ...c.informacoes_de_contato, [k]: v.trim() || undefined })

  async function save(e: React.FormEvent) {
    e.preventDefault()
    const errs: Errors = {}
    if (!c!.nome_do_projeto.trim()) errs.nome = 'Informe o nome do projeto.'
    for (const [k, v] of Object.entries(c!.redes_sociais)) if (v && !URL_RE.test(v)) errs['rs_' + k] = 'Use um link completo começando com https://'
    const em = c!.informacoes_de_contato.email
    if (em && !/^\S+@\S+\.\S+$/.test(em)) errs.email = 'E-mail inválido.'
    setErrors(errs)
    if (Object.keys(errs).length) { focusFirstError(); return }
    setSaving(true)
    try { await api.saveConfig(c!); afterChange(); toast('Configurações salvas') } catch (x) { toast((x as Error).message) } finally { setSaving(false) }
  }

  return (
    <form onSubmit={save} noValidate>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-mata">Configurações e informações institucionais</h1>
        <button disabled={saving} className="btn-primary">{saving ? 'Salvando…' : 'Salvar'}</button>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card title="Identidade">
          <div className="space-y-4">
            <Field label="Nome do projeto" htmlFor="nome" required error={errors.nome}><input id="nome" className="input" value={c.nome_do_projeto} onChange={(e) => set('nome_do_projeto', e.target.value)} /></Field>
            <Field label="Descrição curta" htmlFor="desc"><textarea id="desc" rows={2} className="input" value={c.descricao} onChange={(e) => set('descricao', e.target.value)} /></Field>
            <Field label="Frase institucional" htmlFor="slogan"><input id="slogan" className="input" value={c.slogan} onChange={(e) => set('slogan', e.target.value)} /></Field>
            <Field label="Logo oficial" hint="Envie o arquivo oficial (PNG ou SVG convertido). Sem arquivo, o site usa a logo desenhada em código.">
              <ImageUpload value={c.logo ? { url: c.logo, alt: 'BoraSamuca' } : null} onChange={(v) => set('logo', v?.url ?? null)} folder="marca" label="Logo" />
            </Field>
          </div>
        </Card>
        <Card title="Contato e redes sociais">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="E-mail" htmlFor="email" error={errors.email}><input id="email" type="email" className="input" value={c.informacoes_de_contato.email ?? ''} onChange={(e) => contact('email', e.target.value)} /></Field>
            <Field label="WhatsApp" htmlFor="wa" hint="Com DDI e DDD, ex.: +55 98 9…"><input id="wa" className="input" value={c.informacoes_de_contato.whatsapp ?? ''} onChange={(e) => contact('whatsapp', e.target.value)} /></Field>
            <Field label="Cidade / região" htmlFor="cid" className="sm:col-span-2"><input id="cid" className="input" value={c.informacoes_de_contato.cidade ?? ''} onChange={(e) => contact('cidade', e.target.value)} /></Field>
            {(['instagram', 'youtube', 'tiktok', 'facebook'] as const).map((k) => (
              <Field key={k} label={k[0].toUpperCase() + k.slice(1)} htmlFor={'rs' + k} error={errors['rs_' + k]}>
                <input id={'rs' + k} className="input" placeholder="https://" value={c.redes_sociais[k] ?? ''} onChange={(e) => social(k, e.target.value)} />
              </Field>
            ))}
          </div>
        </Card>
        <Card title="Sobre o BoraSamuca" className="lg:col-span-2">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Sobre o projeto" htmlFor="sobre"><textarea id="sobre" rows={6} className="input" value={c.sobre} onChange={(e) => set('sobre', e.target.value)} /></Field>
            <Field label="Objetivo do projeto" htmlFor="obj"><textarea id="obj" rows={6} className="input" value={c.objetivo} onChange={(e) => set('objetivo', e.target.value)} /></Field>
            <Field label="Créditos" htmlFor="cred" className="md:col-span-2"><textarea id="cred" rows={2} className="input" value={c.creditos} onChange={(e) => set('creditos', e.target.value)} /></Field>
          </div>
        </Card>
        <Card title="Política de privacidade"><RichTextEditor value={c.politica_privacidade} onChange={(v) => set('politica_privacidade', v)} folder="institucional" /></Card>
        <Card title="Termos de uso"><RichTextEditor value={c.termos_de_uso} onChange={(v) => set('termos_de_uso', v)} folder="institucional" /></Card>
      </div>
    </form>
  )
}
