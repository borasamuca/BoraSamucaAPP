import { invalidateQueries } from '../hooks/useQuery'
import { resetSearchIndex } from '../lib/search'
import { UFS } from '../lib/utils'

/** Após qualquer alteração no painel, limpa caches para o site público refletir as mudanças. */
export function afterChange() {
  invalidateQueries('')
  resetSearchIndex()
}

export type Errors = Record<string, string>

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function validateSlug(slug: string, errors: Errors) {
  if (!slug) errors.slug = 'Informe o endereço (slug).'
  else if (!SLUG_RE.test(slug)) errors.slug = 'Use apenas letras minúsculas, números e hífens.'
}

export function validateUF(uf: string, errors: Errors, key = 'estado') {
  if (!uf) errors[key] = 'Selecione o estado.'
  else if (!UFS[uf]) errors[key] = 'Estado inválido.'
}

export function validateCoord(c: { lat: number; lng: number } | null, errors: Errors, key: string) {
  if (!c) return
  if (c.lat < -90 || c.lat > 90 || c.lng < -180 || c.lng > 180) errors[key] = 'Coordenadas fora do intervalo válido.'
}

export function focusFirstError() {
  setTimeout(() => document.querySelector<HTMLElement>('[role="alert"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50)
}
