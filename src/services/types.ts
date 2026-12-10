import type { Artigo, Categoria, CategoriaTipo, Configuracoes, DashboardStats, Destino, Rota } from '../types'

export interface Page<T> { items: T[]; total: number; page: number; pageSize: number }

export type Ordenacao = 'relevancia' | 'nome' | 'recentes'

export interface DestinoFiltro {
  q?: string
  categoria?: string // slug
  estado?: string
  cidade?: string
  experiencia?: string
  ordenacao?: Ordenacao
  page?: number
  pageSize?: number
}

export interface RotaFiltro {
  estado?: string
  regiao?: string
  tipo?: string
  experiencia?: string
  distancia?: 'ate100' | '100a300' | 'mais300' | ''
  page?: number
  pageSize?: number
}

export interface ArtigoFiltro { categoria?: string; page?: number; pageSize?: number }

export interface FacetasDestino { estados: string[]; cidades: { cidade: string; estado: string }[]; experiencias: string[] }
export interface FacetasRota { estados: string[]; regioes: string[]; tipos: string[]; experiencias: string[] }

export type AdminTable = 'destinos' | 'rotas' | 'artigos' | 'categorias'
export interface AdminEntityMap { destinos: Destino; rotas: Rota; artigos: Artigo; categorias: Categoria }

export interface AdminSession { email: string; nome: string; isAdmin: boolean }

export interface DataProvider {
  readonly mode: 'demo' | 'supabase'
  // Público
  getConfig(): Promise<Configuracoes>
  getCategorias(tipo?: CategoriaTipo): Promise<Categoria[]>
  listDestinos(f?: DestinoFiltro): Promise<Page<Destino>>
  getDestinosDestaque(): Promise<Destino[]>
  getDestino(slug: string): Promise<Destino | null>
  getDestinosMapa(): Promise<Destino[]>
  facetasDestinos(): Promise<FacetasDestino>
  listRotas(f?: RotaFiltro): Promise<Page<Rota>>
  getRota(slug: string): Promise<Rota | null>
  getRotasByIds(ids: string[]): Promise<Rota[]>
  facetasRotas(): Promise<FacetasRota>
  listArtigos(f?: ArtigoFiltro): Promise<Page<Artigo>>
  getArtigo(slug: string): Promise<Artigo | null>
  getArtigosByIds(ids: string[]): Promise<Artigo[]>
  getDestinosByIds(ids: string[]): Promise<Destino[]>
  // Admin
  getSession(): Promise<AdminSession | null>
  signIn(email: string, password: string): Promise<AdminSession>
  signOut(): Promise<void>
  stats(): Promise<DashboardStats>
  adminList<K extends AdminTable>(table: K): Promise<AdminEntityMap[K][]>
  adminGet<K extends AdminTable>(table: K, id: string): Promise<AdminEntityMap[K] | null>
  adminSave<K extends AdminTable>(table: K, item: AdminEntityMap[K]): Promise<AdminEntityMap[K]>
  adminDelete(table: AdminTable, id: string): Promise<void>
  saveConfig(c: Configuracoes): Promise<Configuracoes>
  uploadImage(file: File, folder: string): Promise<string>
}
