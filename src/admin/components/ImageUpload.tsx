import { useRef, useState } from 'react'
import { IconArrowLeft, IconArrowRight, IconImage, IconTrash } from '../../components/Icons'
import { api } from '../../services/api'
import type { Imagem } from '../../types'

function useUploader(folder: string) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const upload = async (files: FileList | File[]) => {
    setBusy(true)
    setError('')
    const urls: string[] = []
    try {
      for (const f of Array.from(files)) urls.push(await api.uploadImage(f, folder))
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
    return urls
  }
  return { busy, error, upload }
}

/** Upload de imagem única com texto alternativo e crédito. A imagem é comprimida antes do envio. */
export function ImageUpload({ value, onChange, folder, label = 'Imagem principal' }: { value: Imagem | null; onChange: (v: Imagem | null) => void; folder: string; label?: string }) {
  const input = useRef<HTMLInputElement>(null)
  const { busy, error, upload } = useUploader(folder)
  return (
    <div className="@container">
      <div className="flex flex-col gap-3 @lg:flex-row">
        <button type="button" onClick={() => input.current?.click()} disabled={busy}
          className="relative grid aspect-[16/10] w-full shrink-0 place-items-center overflow-hidden rounded-xl border-2 border-dashed border-areia-300 bg-areia-50 text-sm text-grafite/60 hover:border-mata @lg:w-64"
          aria-label={value ? `Trocar ${label.toLowerCase()}` : `Enviar ${label.toLowerCase()}`}>
          {value?.url ? <img src={value.url} alt="" className="absolute inset-0 h-full w-full object-cover" /> : (
            <span className="flex flex-col items-center gap-1"><IconImage size={28} />{busy ? 'Enviando…' : 'Clique para enviar'}</span>
          )}
          {busy && <span className="absolute inset-0 grid place-items-center bg-white/70 font-semibold">Enviando…</span>}
        </button>
        {value && (
          <div className="min-w-0 flex-1 space-y-2">
            <label className="block"><span className="label">Texto alternativo (acessibilidade)</span>
              <input className="input" value={value.alt} onChange={(e) => onChange({ ...value, alt: e.target.value })} placeholder="Descreva a imagem" />
            </label>
            <label className="block"><span className="label">Crédito da foto</span>
              <input className="input" value={value.credito ?? ''} onChange={(e) => onChange({ ...value, credito: e.target.value })} placeholder="Autor / fonte" />
            </label>
            <button type="button" onClick={() => onChange(null)} className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:underline"><IconTrash size={14} /> Remover imagem</button>
          </div>
        )}
      </div>
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={async (e) => {
        if (!e.target.files?.length) return
        const [url] = await upload(e.target.files)
        if (url) onChange({ url, alt: value?.alt ?? '', credito: value?.credito })
        e.target.value = ''
      }} />
      {error && <p role="alert" className="mt-2 text-xs font-semibold text-red-700">{error}</p>}
      <p className="mt-1 text-xs text-grafite/55">JPG, PNG ou WebP. A imagem é redimensionada e comprimida automaticamente.</p>
    </div>
  )
}

/** Galeria: envio múltiplo, legenda/alt, reordenação e remoção. */
export function GalleryUpload({ value, onChange, folder }: { value: Imagem[]; onChange: (v: Imagem[]) => void; folder: string }) {
  const input = useRef<HTMLInputElement>(null)
  const { busy, error, upload } = useUploader(folder)
  const move = (i: number, d: number) => {
    const next = [...value]
    const j = i + d
    if (j < 0 || j >= next.length) return
    ;[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
  }
  return (
    <div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {value.map((img, i) => (
          <li key={img.url + i} className="overflow-hidden rounded-xl bg-areia-50 shadow-sm">
            <img src={img.url} alt="" className="aspect-[4/3] w-full object-cover" />
            <div className="space-y-1 p-2">
              <input className="input min-h-9 text-xs" value={img.alt} placeholder="Texto alternativo" aria-label={`Texto alternativo da foto ${i + 1}`}
                onChange={(e) => onChange(value.map((x, k) => (k === i ? { ...x, alt: e.target.value } : x)))} />
              <div className="flex justify-between">
                <span className="flex gap-1">
                  <button type="button" onClick={() => move(i, -1)} aria-label="Mover para a esquerda" className="grid h-8 w-8 place-items-center rounded-full hover:bg-mata/10"><IconArrowLeft size={15} /></button>
                  <button type="button" onClick={() => move(i, 1)} aria-label="Mover para a direita" className="grid h-8 w-8 place-items-center rounded-full hover:bg-mata/10"><IconArrowRight size={15} /></button>
                </span>
                <button type="button" onClick={() => onChange(value.filter((_, k) => k !== i))} aria-label="Remover foto" className="grid h-8 w-8 place-items-center rounded-full text-red-700 hover:bg-red-50"><IconTrash size={15} /></button>
              </div>
            </div>
          </li>
        ))}
        <li>
          <button type="button" disabled={busy} onClick={() => input.current?.click()} className="grid aspect-[4/3] w-full place-items-center rounded-xl border-2 border-dashed border-areia-300 text-sm text-grafite/60 hover:border-mata">
            <span className="flex flex-col items-center gap-1"><IconImage size={24} />{busy ? 'Enviando…' : 'Adicionar fotos'}</span>
          </button>
        </li>
      </ul>
      <input ref={input} type="file" accept="image/*" multiple className="hidden" onChange={async (e) => {
        if (!e.target.files?.length) return
        const urls = await upload(e.target.files)
        onChange([...value, ...urls.map((url) => ({ url, alt: '' }))])
        e.target.value = ''
      }} />
      {error && <p role="alert" className="mt-2 text-xs font-semibold text-red-700">{error}</p>}
    </div>
  )
}
