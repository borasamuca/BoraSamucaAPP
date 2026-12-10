import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { useEffect, useMemo } from 'react'
import { MapContainer, Marker, Polyline, TileLayer, useMap, useMapEvents, CircleMarker, ZoomControl } from 'react-leaflet'
import { tileLayer } from '../lib/maps'
import { isPreviewBuild } from '../lib/config'
import type { Coordenada } from '../types'

export type MapStyle = 'mapa' | 'satelite'

export interface MapPin {
  id: string
  lat: number
  lng: number
  label: string
  icon?: string
  tone?: 'sol' | 'mata' | 'oliva'
  small?: boolean
}

const pinCache = new Map<string, L.DivIcon>()
function pinIcon(tone: MapPin['tone'] = 'sol', active = false, small = false) {
  const key = `${tone}-${active}-${small}`
  if (pinCache.has(key)) return pinCache.get(key)!
  const fill = tone === 'mata' ? '#1E3A2E' : tone === 'oliva' ? '#687F68' : '#F4B000'
  const dot = tone === 'sol' ? '#1E3A2E' : '#F4B000'
  const s = small ? 26 : active ? 46 : 36
  const icon = L.divIcon({
    className: 'bs-pin',
    iconSize: [s, s],
    iconAnchor: [s / 2, s],
    html: `<svg width="${s}" height="${s}" viewBox="0 0 24 24" style="filter: drop-shadow(0 2px 3px rgb(0 0 0 / .45))">
      <path d="M12 23s-8-7-8-13a8 8 0 0 1 16 0c0 6-8 13-8 13z" fill="${fill}" stroke="#fff" stroke-width="1.4"/>
      <circle cx="12" cy="10" r="3.2" fill="${dot}"/></svg>`,
  })
  pinCache.set(key, icon)
  return icon
}

function FitBounds({ points, padding = 40, maxZoom = 12 }: { points: Coordenada[]; padding?: number; maxZoom?: number }) {
  const map = useMap()
  const key = points.map((p) => `${p.lat.toFixed(3)},${p.lng.toFixed(3)}`).join('|')
  useEffect(() => {
    if (!points.length) return
    if (points.length === 1) map.setView([points[0].lat, points[0].lng], maxZoom)
    else map.fitBounds(L.latLngBounds(points.map((p) => [p.lat, p.lng])), { padding: [padding, padding], maxZoom })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return null
}

function FlyTo({ target, zoom = 11 }: { target: Coordenada | null; zoom?: number }) {
  const map = useMap()
  useEffect(() => {
    if (target) map.flyTo([target.lat, target.lng], Math.max(map.getZoom(), zoom), { duration: 0.8 })
  }, [target, map, zoom])
  return null
}

function ClickHandler({ onClick }: { onClick?: (c: Coordenada) => void }) {
  useMapEvents({ click: (e) => onClick?.({ lat: e.latlng.lat, lng: e.latlng.lng }) })
  return null
}

function Tiles({ style }: { style: MapStyle }) {
  const t = useMemo(() => tileLayer(), [])
  if (style === 'satelite') {
    return (
      <TileLayer
        url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        attribution="Imagens © Esri, Maxar, Earthstar Geographics"
        maxZoom={18}
      />
    )
  }
  return <TileLayer url={t.url} attribution={t.attribution} tileSize={t.tileSize ?? 256} zoomOffset={t.zoomOffset ?? 0} maxZoom={19} />
}

export interface MapViewProps {
  pins?: MapPin[]
  activeId?: string | null
  onPinClick?: (id: string) => void
  lines?: { points: Coordenada[]; dashed?: boolean }[]
  user?: Coordenada | null
  fit?: Coordenada[]
  flyTo?: Coordenada | null
  center?: Coordenada
  zoom?: number
  style?: MapStyle
  onMapClick?: (c: Coordenada) => void
  className?: string
  interactive?: boolean
  label?: string
}

export function MapView({
  pins = [], activeId, onPinClick, lines = [], user, fit, flyTo, center = { lat: -4.9, lng: -45.3 }, zoom = 6,
  style = 'mapa', onMapClick, className = 'h-72', interactive = true, label = 'Mapa',
}: MapViewProps) {
  return (
    <div className={'relative isolate overflow-hidden ' + className} role="region" aria-label={label}>
      <MapContainer center={[center.lat, center.lng]} zoom={zoom} zoomControl={false} scrollWheelZoom={interactive}
        dragging={interactive} touchZoom={interactive} doubleClickZoom={interactive} className="h-full w-full">
        <Tiles style={style} />
        {interactive && <ZoomControl position="bottomleft" zoomInTitle="Aproximar" zoomOutTitle="Afastar" />}
        {fit && <FitBounds points={fit} />}
        <FlyTo target={flyTo ?? null} />
        <ClickHandler onClick={onMapClick} />
        {lines.map((l, i) => (
          <Polyline key={i} positions={l.points.map((p) => [p.lat, p.lng] as [number, number])}
            pathOptions={{ color: '#F4B000', weight: 5, opacity: 0.95, dashArray: l.dashed ? '2 10' : undefined, lineCap: 'round' }} />
        ))}
        {pins.map((p) => (
          <Marker key={p.id} position={[p.lat, p.lng]} icon={pinIcon(p.tone, p.id === activeId, p.small)} title={p.label} alt={p.label}
            keyboard eventHandlers={{ click: () => onPinClick?.(p.id) }} zIndexOffset={p.id === activeId ? 1000 : 0} />
        ))}
        {user && (
          <>
            <CircleMarker center={[user.lat, user.lng]} radius={16} pathOptions={{ color: '#3B82F6', weight: 0, fillOpacity: 0.2 }} />
            <CircleMarker center={[user.lat, user.lng]} radius={7} pathOptions={{ color: '#fff', weight: 3, fillColor: '#2563EB', fillOpacity: 1 }} />
          </>
        )}
      </MapContainer>
      {isPreviewBuild && (
        <p className="pointer-events-none absolute bottom-2 left-1/2 z-[450] w-max max-w-[90%] -translate-x-1/2 rounded-full bg-grafite/80 px-3 py-1 text-center text-[11px] font-semibold text-areia-50">
          Pré-visualização: o fundo do mapa aparece quando o app estiver no ar
        </p>
      )}
    </div>
  )
}
