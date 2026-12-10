import { useCallback, useState } from 'react'
import type { Coordenada } from '../types'

type GeoState = { status: 'idle' | 'loading' | 'ok' | 'denied' | 'error' | 'unsupported'; coords: Coordenada | null; message?: string }

/** Localização atual, solicitada somente por ação do visitante. */
export function useGeolocation() {
  const [state, setState] = useState<GeoState>({ status: 'idle', coords: null })
  const request = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setState({ status: 'unsupported', coords: null, message: 'Seu navegador não oferece localização.' })
      return
    }
    setState((s) => ({ ...s, status: 'loading' }))
    navigator.geolocation.getCurrentPosition(
      (p) => setState({ status: 'ok', coords: { lat: p.coords.latitude, lng: p.coords.longitude } }),
      (err) => setState({
        status: err.code === err.PERMISSION_DENIED ? 'denied' : 'error',
        coords: null,
        message: err.code === err.PERMISSION_DENIED
          ? 'Permissão de localização negada. Você pode liberar nas configurações do navegador.'
          : 'Não foi possível obter sua localização agora.',
      }),
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 },
    )
  }, [])
  return { ...state, request }
}
