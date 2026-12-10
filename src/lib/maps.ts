import { config } from './config'
import type { Coordenada } from '../types'

/** Abre a navegação externa (Google Maps) até o destino. */
export function directionsUrl(dest: Coordenada | string, origin?: Coordenada | string) {
  const fmt = (p: Coordenada | string) => (typeof p === 'string' ? p : `${p.lat},${p.lng}`)
  const params = new URLSearchParams({ api: '1', destination: fmt(dest) })
  if (origin) params.set('origin', fmt(origin))
  return `https://www.google.com/maps/dir/?${params.toString()}`
}

export function wazeUrl(dest: Coordenada) {
  return `https://waze.com/ul?ll=${dest.lat},${dest.lng}&navigate=yes`
}

export interface TileLayerConfig { url: string; attribution: string; tileSize?: number; zoomOffset?: number }

export function tileLayer(): TileLayerConfig {
  if (config.mapboxToken) {
    return {
      url: `https://api.mapbox.com/styles/v1/mapbox/outdoors-v12/tiles/512/{z}/{x}/{y}@2x?access_token=${config.mapboxToken}`,
      attribution: '© <a href="https://www.mapbox.com/about/maps/">Mapbox</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      tileSize: 512,
      zoomOffset: -1,
    }
  }
  return {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '© <a href="https://www.openstreetmap.org/copyright">colaboradores do OpenStreetMap</a>',
  }
}

export interface RouteEstimate { distanceKm: number; durationMin: number; geometry: Coordenada[] }

/** Calcula rota por estrada via Mapbox Directions (somente se houver token público configurado). */
export async function fetchRoadRoute(a: Coordenada, b: Coordenada, signal?: AbortSignal): Promise<RouteEstimate | null> {
  if (!config.mapboxToken) return null
  const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${a.lng},${a.lat};${b.lng},${b.lat}?geometries=geojson&overview=simplified&access_token=${config.mapboxToken}`
  const res = await fetch(url, { signal })
  if (!res.ok) throw new Error('Não foi possível calcular a rota agora.')
  const data = await res.json()
  const r = data.routes?.[0]
  if (!r) return null
  return {
    distanceKm: r.distance / 1000,
    durationMin: r.duration / 60,
    geometry: (r.geometry.coordinates as [number, number][]).map(([lng, lat]) => ({ lat, lng })),
  }
}

/** Busca de lugares (geocodificação). Usa Mapbox se houver token; senão, Nominatim (OSM). */
export interface PlaceResult { label: string; lat: number; lng: number }
export async function geocode(q: string, signal?: AbortSignal): Promise<PlaceResult[]> {
  if (!q.trim()) return []
  if (config.mapboxToken) {
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(q)}.json?country=br&language=pt&limit=5&access_token=${config.mapboxToken}`
    const res = await fetch(url, { signal })
    if (!res.ok) throw new Error('Busca de lugares indisponível.')
    const data = await res.json()
    return data.features.map((f: { place_name: string; center: [number, number] }) => ({ label: f.place_name, lng: f.center[0], lat: f.center[1] }))
  }
  const url = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=br&limit=5&accept-language=pt-BR&q=${encodeURIComponent(q)}`
  const res = await fetch(url, { signal, headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error('Busca de lugares indisponível.')
  const data = (await res.json()) as { display_name: string; lat: string; lon: string }[]
  return data.map((d) => ({ label: d.display_name, lat: Number(d.lat), lng: Number(d.lon) }))
}

export function formatDuration(min: number) {
  const h = Math.floor(min / 60)
  const m = Math.round(min % 60)
  if (h === 0) return `${m} min`
  return m ? `${h} h ${m} min` : `${h} h`
}
