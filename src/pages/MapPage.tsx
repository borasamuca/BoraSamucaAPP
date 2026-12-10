import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CategoryIcon } from '../components/CategoryIcon'
import { IconArrowRight, IconCrosshair, IconFilter, IconLayers, IconNavigate, IconPin, IconRoute, IconSearch, IconX } from '../components/Icons'
import { Img } from '../components/Img'
import { MapView, type MapStyle } from '../components/MapView'
import { Seo } from '../components/Seo'
import { DemoBadge, ErrorState } from '../components/States'
import { useCategorias } from '../hooks/useConfig'
import { useGeolocation } from '../hooks/useGeolocation'
import { useQuery } from '../hooks/useQuery'
import { config } from '../lib/config'
import { directionsUrl, fetchRoadRoute, formatDuration, geocode, type PlaceResult, type RouteEstimate } from '../lib/maps'
import { cn, formatKm, haversineKm, normalize } from '../lib/utils'
import { api } from '../services/api'
import type { Coordenada, Destino } from '../types'

type Panel = 'none' | 'route' | 'near'

export default function MapPage() {
  const [params, setParams] = useSearchParams()
  const destinos = useQuery('mapa:destinos', () => api.getDestinosMapa())
  const cats = useCategorias('destino')
  const geo = useGeolocation()
  const [style, setStyle] = useState<MapStyle>('mapa')
  const [catFilter, setCatFilter] = useState<string>('')
  const [showCats, setShowCats] = useState(false)
  const [panel, setPanel] = useState<Panel>('none')
  const [query, setQuery] = useState('')
  const [places, setPlaces] = useState<PlaceResult[]>([])
  const [flyTo, setFlyTo] = useState<Coordenada | null>(null)
  const [routeLine, setRouteLine] = useState<Coordenada[] | null>(null)
  const selectedSlug = params.get('d')

  const catById = useMemo(() => new Map(cats.data?.map((c) => [c.id, c])), [cats.data])
  const list = useMemo(() => (destinos.data ?? []).filter((d) => !catFilter || d.categoria_id === catFilter), [destinos.data, catFilter])
  const selected = destinos.data?.find((d) => d.slug === selectedSlug) ?? null

  const select = (d: Destino | null) => {
    const next = new URLSearchParams(params)
    if (d) next.set('d', d.slug)
    else next.delete('d')
    setParams(next, { replace: true })
    if (d) setFlyTo({ lat: d.latitude!, lng: d.longitude! })
  }

  useEffect(() => { if (geo.status === 'ok' && geo.coords) setFlyTo(geo.coords) }, [geo.status, geo.coords])

  // Busca: destinos cadastrados + lugares (geocodificação)
  const localMatches = query.trim().length >= 2
    ? (destinos.data ?? []).filter((d) => normalize(`${d.nome} ${d.cidade}`).includes(normalize(query))).slice(0, 5) : []
  useEffect(() => {
    if (query.trim().length < 3) { setPlaces([]); return }
    const ctrl = new AbortController()
    const t = setTimeout(() => geocode(query, ctrl.signal).then(setPlaces).catch(() => setPlaces([])), 450)
    return () => { clearTimeout(t); ctrl.abort() }
  }, [query])

  const nearby = useMemo(() => {
    if (!geo.coords) return []
    return (destinos.data ?? [])
      .map((d) => ({ d, km: haversineKm(geo.coords!, { lat: d.latitude!, lng: d.longitude! }) }))
      .sort((a, b) => a.km - b.km).slice(0, 10)
  }, [geo.coords, destinos.data])

  const pins = list.map((d) => ({ id: d.id, lat: d.latitude!, lng: d.longitude!, label: d.nome }))
  const fit = useMemo(() => (destinos.data ?? []).map((d) => ({ lat: d.latitude!, lng: d.longitude! })), [destinos.data])

  return (
    <div className="relative h-[calc(100dvh-64px-env(safe-area-inset-bottom))] md:h-[calc(100dvh-72px)]">
      <Seo title="Mapa de destinos" description="Mapa interativo com destinos, cachoeiras, praias, mirantes e rotas do BoraSamuca." />
      <h1 className="sr-only">Mapa de destinos</h1>

      <MapView
        className="h-full"
        label="Mapa interativo de destinos"
        pins={pins}
        activeId={selected?.id}
        onPinClick={(id) => select(destinos.data!.find((d) => d.id === id)!)}
        user={geo.coords}
        fit={selectedSlug ? undefined : fit}
        flyTo={flyTo}
        style={style}
        lines={routeLine ? [{ points: routeLine }] : []}
        onMapClick={() => { if (selected) select(null) }}
      />

      {/* Barra superior */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[500] p-3 md:p-4">
        <div className="pointer-events-auto mx-auto flex max-w-xl gap-2">
          <div className="relative flex-1">
            <label className="flex h-12 items-center gap-2 rounded-full bg-areia-50 pl-4 pr-2 shadow-lg">
              <IconSearch size={19} className="text-mata" />
              <span className="sr-only">Buscar lugares no mapa</span>
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar destino, cidade ou lugar"
                className="min-w-0 flex-1 bg-transparent text-sm focus:outline-none" />
              {query && <button onClick={() => setQuery('')} aria-label="Limpar" className="grid h-9 w-9 place-items-center text-grafite/50"><IconX size={17} /></button>}
            </label>
            {(localMatches.length > 0 || places.length > 0) && (
              <ul className="absolute inset-x-0 top-14 max-h-[50vh] overflow-y-auto rounded-2xl bg-areia-50 py-1 shadow-xl">
                {localMatches.map((d) => (
                  <li key={d.id}>
                    <button onClick={() => { select(d); setQuery('') }} className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-mata/5">
                      <IconPin size={18} className="shrink-0 text-sol-600" />
                      <span className="min-w-0"><span className="block truncate text-sm font-semibold">{d.nome}</span><span className="block text-xs text-grafite/60">Destino · {d.cidade}, {d.estado}</span></span>
                    </button>
                  </li>
                ))}
                {places.map((p, i) => (
                  <li key={i}>
                    <button onClick={() => { setFlyTo({ lat: p.lat, lng: p.lng }); setQuery('') }} className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-mata/5">
                      <IconSearch size={16} className="shrink-0 text-oliva" />
                      <span className="line-clamp-2 text-sm">{p.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button onClick={() => setShowCats((s) => !s)} aria-expanded={showCats} aria-label="Filtrar por categoria"
            className={cn('relative grid h-12 w-12 shrink-0 place-items-center rounded-full shadow-lg', showCats || catFilter ? 'bg-mata text-sol' : 'bg-areia-50 text-mata')}>
            <IconFilter size={20} />
          </button>
        </div>
        {showCats && (
          <div className="no-scrollbar pointer-events-auto mx-auto mt-2 flex max-w-xl gap-2 overflow-x-auto pb-1">
            <button onClick={() => setCatFilter('')} className={cn('chip shadow', !catFilter && 'chip-active')}>Todos</button>
            {cats.data?.map((c) => (
              <button key={c.id} onClick={() => setCatFilter(c.id === catFilter ? '' : c.id)} className={cn('chip shadow', c.id === catFilter && 'chip-active')}>
                <CategoryIcon name={c.icone} size={15} />{c.nome}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Botões laterais */}
      <div className="absolute right-3 top-20 z-[500] flex flex-col gap-2 md:right-4 md:top-24">
        <MapBtn label="Minha localização" onClick={geo.request} active={geo.status === 'ok'} busy={geo.status === 'loading'}><IconCrosshair size={21} /></MapBtn>
        <MapBtn label={style === 'mapa' ? 'Ver satélite' : 'Ver mapa'} onClick={() => setStyle((s) => (s === 'mapa' ? 'satelite' : 'mapa'))} active={style === 'satelite'}><IconLayers size={21} /></MapBtn>
        <MapBtn label="Consultar rota" onClick={() => { setPanel(panel === 'route' ? 'none' : 'route'); select(null) }} active={panel === 'route'}><IconRoute size={21} /></MapBtn>
        <MapBtn label="Destinos próximos" onClick={() => { if (!geo.coords) geo.request(); setPanel(panel === 'near' ? 'none' : 'near'); select(null) }} active={panel === 'near'}><IconNavigate size={20} /></MapBtn>
      </div>

      {(geo.status === 'denied' || geo.status === 'error' || geo.status === 'unsupported') && (
        <div role="alert" className="absolute inset-x-3 top-20 z-[600] mx-auto max-w-md rounded-xl bg-grafite px-4 py-3 text-sm text-areia-50 shadow-lg">{geo.message}</div>
      )}
      {destinos.error && <div className="absolute inset-x-3 top-20 z-[600] mx-auto max-w-md"><ErrorState error={destinos.error} onRetry={destinos.reload} /></div>}

      {/* Painéis inferiores */}
      <div className="absolute inset-x-0 bottom-0 z-[600] p-3 md:bottom-4 md:left-4 md:right-auto md:w-[400px] md:p-0">
        {selected && <PinCard d={selected} catName={catById.get(selected.categoria_id ?? '')?.nome} catIcon={catById.get(selected.categoria_id ?? '')?.icone}
          user={geo.coords} onClose={() => select(null)} />}
        {!selected && panel === 'route' && <RoutePanel destinos={destinos.data ?? []} user={geo.coords} onLine={setRouteLine} onClose={() => { setPanel('none'); setRouteLine(null) }} requestGeo={geo.request} />}
        {!selected && panel === 'near' && (
          <Sheet title="Destinos próximos" onClose={() => setPanel('none')}>
            {geo.status === 'loading' && <p className="text-sm text-grafite/70">Obtendo sua localização…</p>}
            {geo.status !== 'ok' && geo.status !== 'loading' && (
              <div className="text-sm text-grafite/75">
                <p>Permita o acesso à localização para ver os destinos mais perto de você. Ela é usada só neste aparelho e não é armazenada.</p>
                <button onClick={geo.request} className="btn-primary mt-3">Usar minha localização</button>
              </div>
            )}
            {geo.status === 'ok' && (
              <ul className="-mx-1 max-h-[40vh] divide-y divide-areia-300 overflow-y-auto">
                {nearby.map(({ d, km }) => (
                  <li key={d.id}>
                    <button onClick={() => select(d)} className="flex w-full items-center gap-3 px-1 py-2.5 text-left hover:bg-mata/5">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-mata/10 text-mata"><CategoryIcon name={catById.get(d.categoria_id ?? '')?.icone ?? 'pin'} size={18} /></span>
                      <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{d.nome}</span><span className="block text-xs text-grafite/60">{d.cidade}, {d.estado}</span></span>
                      <span className="shrink-0 text-xs font-bold text-oliva">{formatKm(km)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {geo.status === 'ok' && <p className="mt-2 text-[11px] text-grafite/55">Distâncias em linha reta, apenas para referência.</p>}
          </Sheet>
        )}
      </div>
    </div>
  )
}

function MapBtn({ label, onClick, active, busy, children }: { label: string; onClick: () => void; active?: boolean; busy?: boolean; children: React.ReactNode }) {
  return (
    <button onClick={onClick} aria-label={label} title={label} aria-pressed={active}
      className={cn('grid h-12 w-12 place-items-center rounded-full shadow-lg transition', active ? 'bg-mata text-sol' : 'bg-areia-50 text-mata hover:bg-white', busy && 'animate-pulse')}>
      {children}
    </button>
  )
}

function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl bg-areia-50 p-4 shadow-2xl" aria-label={title}>
      <div className="mx-auto -mt-1 mb-2 h-1 w-10 rounded-full bg-areia-300 md:hidden" aria-hidden />
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-bold text-mata">{title}</h2>
        <button onClick={onClose} aria-label="Fechar" className="grid h-9 w-9 place-items-center rounded-full hover:bg-mata/10"><IconX size={18} /></button>
      </div>
      {children}
    </section>
  )
}

function PinCard({ d, catName, catIcon, user, onClose }: { d: Destino; catName?: string; catIcon?: string; user: Coordenada | null; onClose: () => void }) {
  const coord = { lat: d.latitude!, lng: d.longitude! }
  return (
    <section className="relative rounded-3xl bg-areia-50 p-3 shadow-2xl" aria-label={`Destino selecionado: ${d.nome}`}>
      <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-areia-300 md:hidden" aria-hidden />
      <button onClick={onClose} aria-label="Fechar" className="absolute right-2 top-2 z-10 grid h-9 w-9 place-items-center rounded-full bg-areia-50/90 hover:bg-white"><IconX size={18} /></button>
      <div className="flex gap-3">
        <div className="relative h-24 w-28 shrink-0 overflow-hidden rounded-xl">
          <Img image={d.imagem_principal} seed={d.id} icon={catIcon} label={d.nome} />
        </div>
        <div className="min-w-0 flex-1 pr-8">
          <div className="flex flex-wrap items-center gap-1">{catName && <span className="tag">{catName}</span>}{d.demo && <DemoBadge />}</div>
          <h2 className="mt-1 font-bold leading-tight text-mata">{d.nome}</h2>
          <p className="text-xs text-grafite/70">{d.cidade}, {d.estado}{user && ` · ${formatKm(haversineKm(user, coord))} em linha reta`}</p>
        </div>
      </div>
      <p className="mt-2 line-clamp-2 text-sm text-grafite/80">{d.resumo}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <a href={directionsUrl(coord)} target="_blank" rel="noopener noreferrer" className="btn-action">Como chegar</a>
        <Link to={`/destinos/${d.slug}`} className="btn-primary">Ver detalhes <IconArrowRight size={16} /></Link>
      </div>
    </section>
  )
}

function RoutePanel({ destinos, user, onLine, onClose, requestGeo }: {
  destinos: Destino[]; user: Coordenada | null; onLine: (l: Coordenada[] | null) => void; onClose: () => void; requestGeo: () => void
}) {
  const [origem, setOrigem] = useState('')
  const [destino, setDestino] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [res, setRes] = useState<{ a: Coordenada; b: Coordenada; aLabel: string; bLabel: string; straight: number; road: RouteEstimate | null } | null>(null)

  async function resolve(text: string): Promise<{ c: Coordenada; label: string } | null> {
    const t = text.trim()
    if (t === 'Minha localização' && user) return { c: user, label: t }
    const d = destinos.find((x) => normalize(x.nome) === normalize(t))
    if (d) return { c: { lat: d.latitude!, lng: d.longitude! }, label: d.nome }
    const [first] = await geocode(t)
    return first ? { c: { lat: first.lat, lng: first.lng }, label: first.label.split(',').slice(0, 2).join(',') } : null
  }

  async function calc(e: React.FormEvent) {
    e.preventDefault()
    setErr('')
    setRes(null)
    onLine(null)
    if (!origem.trim() || !destino.trim()) { setErr('Informe a origem e o destino.'); return }
    setBusy(true)
    try {
      const [a, b] = await Promise.all([resolve(origem), resolve(destino)])
      if (!a) throw new Error(`Não encontramos “${origem}”.`)
      if (!b) throw new Error(`Não encontramos “${destino}”.`)
      let road: RouteEstimate | null = null
      try { road = await fetchRoadRoute(a.c, b.c) } catch { road = null }
      setRes({ a: a.c, b: b.c, aLabel: a.label, bLabel: b.label, straight: haversineKm(a.c, b.c), road })
      onLine(road ? road.geometry : [a.c, b.c])
    } catch (e2) {
      setErr((e2 as Error).message || 'Não foi possível consultar a rota.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Sheet title="Consultar rota" onClose={onClose}>
      <form onSubmit={calc} className="space-y-2">
        <datalist id="dest-list">{destinos.map((d) => <option key={d.id} value={d.nome} />)}</datalist>
        <div className="flex gap-2">
          <label className="flex-1"><span className="sr-only">Origem</span>
            <input value={origem} onChange={(e) => setOrigem(e.target.value)} placeholder="Origem (cidade ou endereço)" list="dest-list" className="input" />
          </label>
          <button type="button" onClick={() => { if (user) setOrigem('Minha localização'); else requestGeo() }} className="btn-ghost px-3" aria-label="Usar minha localização como origem" title="Usar minha localização">
            <IconCrosshair size={18} />
          </button>
        </div>
        <label className="block"><span className="sr-only">Destino</span>
          <input value={destino} onChange={(e) => setDestino(e.target.value)} placeholder="Destino" list="dest-list" className="input" />
        </label>
        <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? 'Consultando…' : 'Consultar'}</button>
      </form>
      {err && <p role="alert" className="mt-2 text-sm font-semibold text-red-700">{err}</p>}
      {res && (
        <div className="mt-3 rounded-2xl bg-white/70 p-3 text-sm">
          <p className="font-semibold text-mata">{res.aLabel} → {res.bLabel}</p>
          {res.road ? (
            <p className="mt-1">Por estrada: <strong>{formatKm(res.road.distanceKm)}</strong> · cerca de <strong>{formatDuration(res.road.durationMin)}</strong> <span className="text-xs text-grafite/60">(estimativa Mapbox, sem considerar trânsito ou condições da via)</span></p>
          ) : (
            <p className="mt-1">Distância em linha reta: <strong>{formatKm(res.straight)}</strong>. <span className="text-xs text-grafite/60">{config.mapboxToken ? 'Não foi possível calcular o trajeto por estrada.' : 'A distância por estrada aparece no serviço de navegação.'}</span></p>
          )}
          <a href={directionsUrl(res.b, res.a)} target="_blank" rel="noopener noreferrer" className="btn-action mt-3 w-full">
            <IconNavigate size={17} /> Abrir navegação
          </a>
        </div>
      )}
    </Sheet>
  )
}
