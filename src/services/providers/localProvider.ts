/**
 * Provedor de MODO DEMONSTRAÇÃO.
 * Usado quando o Supabase não está configurado. Os dados ficam no
 * localStorage do navegador: cada pessoa vê a sua própria cópia, e nada é
 * compartilhado com outros visitantes. Serve para experimentar o app e o
 * painel administrativo antes de conectar o banco de dados real.
 */
import { seedArtigos, seedCategorias, seedConfiguracoes, seedDestinos, seedRotas } from '../../data/seed'
import { blobToDataUrl, compressImage } from '../../lib/image'
import { KEYS, readJSON } from '../../lib/storage'
import type { Artigo, Categoria, Configuracoes, Destino, Rota } from '../../types'
import { filterArtigos, filterDestinos, filterRotas, uniqSorted } from '../filters'
import type { AdminEntityMap, AdminSession, AdminTable, DataProvider } from '../types'

interface DemoDb {
  destinos: Destino[]
  rotas: Rota[]
  artigos: Artigo[]
  categorias: Categoria[]
  configuracoes: Configuracoes
}

export const DEMO_ADMIN = { email: 'admin@demo.borasamuca', password: 'bora-demo' }

function fresh(): DemoDb {
  return structuredClone({
    destinos: seedDestinos, rotas: seedRotas, artigos: seedArtigos, categorias: seedCategorias, configuracoes: seedConfiguracoes,
  })
}

let cache: DemoDb | null = null
function db(): DemoDb {
  if (!cache) cache = readJSON<DemoDb | null>(KEYS.demoDb, null) ?? fresh()
  return cache
}
function persist() {
  try {
    localStorage.setItem(KEYS.demoDb, JSON.stringify(cache))
  } catch (e) {
    // Sem armazenamento disponível: os dados ficam só na memória desta aba.
    if ((e as DOMException)?.name === 'QuotaExceededError') {
      throw new Error('O armazenamento do navegador está cheio. No modo demonstração, use imagens menores ou restaure os dados de exemplo.')
    }
  }
}

const ss = {
  get: (k: string) => { try { return sessionStorage.getItem(k) } catch { return memSession } },
  set: (k: string, v: string) => { memSession = v; try { sessionStorage.setItem(k, v) } catch { /* sem armazenamento */ } },
  del: (k: string) => { memSession = null; try { sessionStorage.removeItem(k) } catch { /* sem armazenamento */ } },
}
let memSession: string | null = null

const delay = <T,>(v: T, ms = 120) => new Promise<T>((r) => setTimeout(() => r(v), ms))
const pub = <T extends { status: string }>(arr: T[]) => arr.filter((x) => x.status === 'publicado')

export function resetDemoData() {
  cache = fresh()
  persist()
}

function requireSession() {
  if (!ss.get(KEYS.demoSession)) throw new Error('Sessão expirada. Entre novamente.')
}

export const localProvider: DataProvider = {
  mode: 'demo',

  getConfig: () => delay(db().configuracoes, 30),
  getCategorias: (tipo) =>
    delay(pub(db().categorias).filter((c) => !tipo || c.tipo === tipo).sort((a, b) => a.ordem - b.ordem), 40),
  listDestinos: (f) => delay(filterDestinos(db().destinos, db().categorias, f)),
  getDestinosDestaque: () =>
    delay(pub(db().destinos).filter((d) => d.destaque).sort((a, b) => a.destaque_ordem - b.destaque_ordem)),
  getDestino: (slug) => delay(pub(db().destinos).find((d) => d.slug === slug) ?? null),
  getDestinosMapa: () => delay(pub(db().destinos).filter((d) => d.latitude != null && d.longitude != null)),
  getDestinosByIds: (ids) => delay(pub(db().destinos).filter((d) => ids.includes(d.id))),
  facetasDestinos: async () => {
    const list = pub(db().destinos)
    return delay({
      estados: uniqSorted(list.map((d) => d.estado)),
      cidades: uniqSorted(list.map((d) => `${d.cidade}|${d.estado}`)).map((s) => {
        const [cidade, estado] = s.split('|')
        return { cidade, estado }
      }),
      experiencias: uniqSorted(list.flatMap((d) => d.experiencias)),
    }, 40)
  },
  listRotas: (f) => delay(filterRotas(db().rotas, f)),
  getRota: (slug) => delay(pub(db().rotas).find((r) => r.slug === slug) ?? null),
  getRotasByIds: (ids) => delay(ids.map((id) => pub(db().rotas).find((r) => r.id === id)).filter((r): r is Rota => !!r)),
  facetasRotas: () => {
    const list = pub(db().rotas)
    return delay({
      estados: uniqSorted(list.map((r) => r.estado)),
      regioes: uniqSorted(list.map((r) => r.regiao)),
      tipos: uniqSorted(list.map((r) => r.tipo_de_percurso)),
      experiencias: uniqSorted(list.map((r) => r.experiencia)),
    }, 40)
  },
  listArtigos: (f) => delay(filterArtigos(db().artigos, db().categorias, f)),
  getArtigo: (slug) => delay(pub(db().artigos).find((a) => a.slug === slug) ?? null),
  getArtigosByIds: (ids) => delay(ids.map((id) => pub(db().artigos).find((a) => a.id === id)).filter((a): a is Artigo => !!a)),

  async getSession() {
    const email = ss.get(KEYS.demoSession)
    return email ? { email, nome: 'Administrador (demo)', isAdmin: true } : null
  },
  async signIn(email, password) {
    await delay(null, 300)
    if (email.trim().toLowerCase() !== DEMO_ADMIN.email || password !== DEMO_ADMIN.password) {
      throw new Error('E-mail ou senha incorretos.')
    }
    ss.set(KEYS.demoSession, DEMO_ADMIN.email)
    return { email: DEMO_ADMIN.email, nome: 'Administrador (demo)', isAdmin: true } satisfies AdminSession
  },
  async signOut() {
    ss.del(KEYS.demoSession)
  },
  async stats() {
    const d = db()
    const all = [...d.destinos, ...d.rotas, ...d.artigos]
    return {
      destinos: d.destinos.length,
      rotas: d.rotas.length,
      artigos: d.artigos.length,
      categorias: d.categorias.length,
      publicados: all.filter((x) => x.status === 'publicado').length,
      rascunhos: all.filter((x) => x.status === 'rascunho').length,
    }
  },
  async adminList<K extends AdminTable>(table: K) {
    requireSession()
    return delay([...(db()[table] as AdminEntityMap[K][])])
  },
  async adminGet<K extends AdminTable>(table: K, id: string) {
    requireSession()
    return delay(((db()[table] as AdminEntityMap[K][]).find((x) => x.id === id) ?? null))
  },
  async adminSave<K extends AdminTable>(table: K, item: AdminEntityMap[K]) {
    requireSession()
    const list = db()[table] as AdminEntityMap[K][]
    const dup = list.find((x) => x.slug === item.slug && x.id !== item.id)
    if (dup) throw new Error('Já existe um item com este endereço (slug). Escolha outro.')
    const now = new Date().toISOString()
    const saved = { ...item, ...('data_atualizacao' in item ? { data_atualizacao: now } : {}) } as AdminEntityMap[K]
    const idx = list.findIndex((x) => x.id === item.id)
    if (idx >= 0) list[idx] = saved
    else list.push(saved)
    persist()
    return delay(saved)
  },
  async adminDelete(table, id) {
    requireSession()
    const d = db()
    if (table === 'categorias') {
      const inUse = d.destinos.some((x) => x.categoria_id === id) || d.artigos.some((x) => x.categoria_id === id)
      if (inUse) throw new Error('Esta categoria está em uso. Mova os conteúdos para outra categoria antes de excluir.')
    }
    ;(d[table] as { id: string }[]).splice((d[table] as { id: string }[]).findIndex((x) => x.id === id), 1)
    d.configuracoes.home_artigos = d.configuracoes.home_artigos.filter((x) => x !== id)
    d.configuracoes.home_rotas = d.configuracoes.home_rotas.filter((x) => x !== id)
    persist()
    await delay(null)
  },
  async saveConfig(c) {
    requireSession()
    db().configuracoes = c
    persist()
    return delay(c)
  },
  async uploadImage(file) {
    requireSession()
    // No modo demonstração a imagem é comprimida e guardada como data URL.
    const blob = await compressImage(file, 1280, 0.72)
    return blobToDataUrl(blob)
  },
}
