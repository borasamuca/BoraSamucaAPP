import { useState } from 'react'
import { IconSearch } from '../../components/Icons'
import { MapView } from '../../components/MapView'
import { geocode, type PlaceResult } from '../../lib/maps'
import type { Coordenada } from '../../types'

/** Define latitude/longitude clicando no mapa, buscando um lugar ou digitando. */
export function LocationPicker({ value, onChange, error }: { value: Coordenada | null; onChange: (c: Coordenada | null) => void; error?: string }) {
  const [q, setQ] = useState('')
  const [results, setResults] = useState<PlaceResult[]>([])
  const [busy, setBusy] = useState(false)
  const [fly, setFly] = useState<Coordenada | null>(null)

  const search = async () => {
    if (!q.trim()) return
    setBusy(true)
    try { setResults(await geocode(q)) } catch { setResults([]) } finally { setBusy(false) }
  }
  const setNum = (k: 'lat' | 'lng', v: string) => {
    const n = v === '' ? NaN : Number(v.replace(',', '.'))
    if (Number.isNaN(n) && v === '' && (k === 'lat' ? !value?.lng : !value?.lat)) return onChange(null)
    onChange({ lat: value?.lat ?? 0, lng: value?.lng ?? 0, [k]: Number.isNaN(n) ? 0 : n })
  }

  return (
    <div className="space-y-3">
      <div className="relative flex gap-2">
        <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar lugar para posicionar o pin"
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void search() } }} aria-label="Buscar lugar" />
        <button type="button" onClick={search} className="btn-ghost px-4" disabled={busy}><IconSearch size={17} /></button>
        {results.length > 0 && (
          <ul className="absolute inset-x-0 top-12 z-[700] max-h-60 overflow-auto rounded-xl bg-white py-1 shadow-xl">
            {results.map((r, i) => (
              <li key={i}><button type="button" className="w-full px-3 py-2 text-left text-sm hover:bg-mata/5"
                onClick={() => { const c = { lat: r.lat, lng: r.lng }; onChange(c); setFly(c); setResults([]) }}>{r.label}</button></li>
            ))}
          </ul>
        )}
      </div>
      <MapView className="h-64 rounded-xl" label="Clique no mapa para definir a localização"
        pins={value ? [{ id: 'p', lat: value.lat, lng: value.lng, label: 'Localização' }] : []}
        center={value ?? undefined} zoom={value ? 11 : 5} flyTo={fly}
        onMapClick={(c) => onChange({ lat: +c.lat.toFixed(6), lng: +c.lng.toFixed(6) })} />
      <div className="grid grid-cols-2 gap-3">
        <label><span className="label">Latitude</span><input className="input" inputMode="decimal" value={value?.lat ?? ''} onChange={(e) => setNum('lat', e.target.value)} /></label>
        <label><span className="label">Longitude</span><input className="input" inputMode="decimal" value={value?.lng ?? ''} onChange={(e) => setNum('lng', e.target.value)} /></label>
      </div>
      <div className="flex items-center justify-between">
        <p className="text-xs text-grafite/55">Clique no mapa para posicionar o pin.</p>
        {value && <button type="button" onClick={() => onChange(null)} className="text-xs font-semibold text-red-700 hover:underline">Remover localização</button>}
      </div>
      {error && <p role="alert" className="text-xs font-semibold text-red-700">{error}</p>}
    </div>
  )
}
