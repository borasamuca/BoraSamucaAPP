import { api } from '../services/api'
import type { CategoriaTipo } from '../types'
import { useQuery } from './useQuery'

export const useConfig = () => useQuery('config', () => api.getConfig())
export const useCategorias = (tipo?: CategoriaTipo) => useQuery(`categorias:${tipo ?? 'all'}`, () => api.getCategorias(tipo))
