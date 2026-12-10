/**
 * Provedor Supabase (PostgreSQL + Auth + Storage).
 * A segurança é garantida pelas políticas RLS em supabase/migrations:
 * visitantes (anon) só leem conteúdo publicado; apenas administradores
 * ativos (tabela `administradores`) podem escrever.
 */
import type { PostgrestError, SupabaseClient } from '@supabase/supabase-js'
import { compressImage } from '../../lib/image'
import { MEDIA_BUCKET } from '../../lib/supabase'
import { normalize, uid } from '../../lib/utils'
import type { Artigo, Categoria, Configuracoes, Destino, Rota } from '../../types'
import { uniqSorted } from '../filters'
import type { AdminEntityMap, AdminSession, AdminTable, DataProvider, Page } from '../types'

function check<T>(res: { data: T; error: PostgrestError | null }): T {
  if (res.error) {
    if (res.error.code === '23505') throw new Error('Já existe um item com este endereço (slug). Escolha outro.')
    if (res.error.code === '23503') throw new Error('Este item está sendo usado por outros conteúdos e não pode ser excluído.')
    if (res.error.code === '42501') throw new Error('Você não tem permissão para esta ação.')
    throw new Error(res.error.message || 'Erro ao acessar o banco de dados.')
  }
  return res.data
}

/** Escapa caracteres especiais usados nos filtros do PostgREST. */
const esc = (s: string) => s.replace(/[%,()*\\]/g, ' ').trim()

export function createSupabaseProvider(sb: SupabaseClient): DataProvider {
  let catCache: Categoria[] | null = null
  async function categorias() {
    if (!catCache) catCache = check(await sb.from('categorias').select('*').eq('status', 'publicado').order('ordem'))
    return catCache!
  }
  async function catId(slug?: string) {
    if (!slug) return undefined
    return (await categorias()).find((c) => c.slug === slug)?.id ?? '00000000-0000-0000-0000-000000000000'
  }

  async function session(): Promise<AdminSession | null> {
    const { data } = await sb.auth.getSession()
    const user = data.session?.user
    if (!user) return null
    const { data: admin } = await sb.from('administradores').select('nome,status').eq('id', user.id).maybeSingle()
    return { email: user.email ?? '', nome: admin?.nome ?? user.email ?? '', isAdmin: admin?.status === 'ativo' }
  }

  return {
    mode: 'supabase',

    async getConfig() {
      return check(await sb.from('configuracoes').select('*').eq('id', 'config').single()) as Configuracoes
    },
    async getCategorias(tipo) {
      const all = await categorias()
      return all.filter((c) => !tipo || c.tipo === tipo)
    },
    async listDestinos(f = {}) {
      const page = f.page ?? 1
      const pageSize = f.pageSize ?? 12
      let q = sb.from('destinos').select('*', { count: 'exact' }).eq('status', 'publicado')
      if (f.categoria) q = q.eq('categoria_id', (await catId(f.categoria))!)
      if (f.estado) q = q.eq('estado', f.estado)
      if (f.cidade) q = q.ilike('cidade', esc(f.cidade))
      if (f.experiencia) q = q.contains('experiencias', [f.experiencia])
      if (f.q) {
        const t = esc(f.q)
        q = q.or(`nome.ilike.*${t}*,cidade.ilike.*${t}*,resumo.ilike.*${t}*,estado.ilike.*${t}*`)
      }
      if (f.ordenacao === 'nome') q = q.order('nome')
      else if (f.ordenacao === 'recentes') q = q.order('data_atualizacao', { ascending: false })
      else q = q.order('destaque', { ascending: false }).order('destaque_ordem').order('nome')
      const res = await q.range((page - 1) * pageSize, page * pageSize - 1)
      const items = check(res) as Destino[]
      return { items, total: res.count ?? items.length, page, pageSize } satisfies Page<Destino>
    },
    async getDestinosDestaque() {
      return check(await sb.from('destinos').select('*').eq('status', 'publicado').eq('destaque', true).order('destaque_ordem').limit(12)) as Destino[]
    },
    async getDestino(slug) {
      return check(await sb.from('destinos').select('*').eq('status', 'publicado').eq('slug', slug).maybeSingle()) as Destino | null
    },
    async getDestinosMapa() {
      return check(await sb.from('destinos').select('*').eq('status', 'publicado').not('latitude', 'is', null).not('longitude', 'is', null).limit(2000)) as Destino[]
    },
    async getDestinosByIds(ids) {
      if (!ids.length) return []
      return check(await sb.from('destinos').select('*').eq('status', 'publicado').in('id', ids)) as Destino[]
    },
    async facetasDestinos() {
      const rows = check(await sb.from('destinos').select('cidade,estado,experiencias').eq('status', 'publicado')) as Pick<Destino, 'cidade' | 'estado' | 'experiencias'>[]
      return {
        estados: uniqSorted(rows.map((r) => r.estado)),
        cidades: uniqSorted(rows.map((r) => `${r.cidade}|${r.estado}`)).map((s) => {
          const [cidade, estado] = s.split('|')
          return { cidade, estado }
        }),
        experiencias: uniqSorted(rows.flatMap((r) => r.experiencias ?? [])),
      }
    },
    async listRotas(f = {}) {
      const page = f.page ?? 1
      const pageSize = f.pageSize ?? 12
      let q = sb.from('rotas').select('*', { count: 'exact' }).eq('status', 'publicado')
      if (f.estado) q = q.eq('estado', f.estado)
      if (f.regiao) q = q.eq('regiao', f.regiao)
      if (f.tipo) q = q.eq('tipo_de_percurso', f.tipo)
      if (f.experiencia) q = q.eq('experiencia', f.experiencia)
      if (f.distancia === 'ate100') q = q.lte('distancia_km', 100)
      if (f.distancia === '100a300') q = q.gt('distancia_km', 100).lte('distancia_km', 300)
      if (f.distancia === 'mais300') q = q.gt('distancia_km', 300)
      const res = await q.order('destaque', { ascending: false }).order('nome').range((page - 1) * pageSize, page * pageSize - 1)
      const items = check(res) as Rota[]
      return { items, total: res.count ?? items.length, page, pageSize }
    },
    async getRota(slug) {
      return check(await sb.from('rotas').select('*').eq('status', 'publicado').eq('slug', slug).maybeSingle()) as Rota | null
    },
    async getRotasByIds(ids) {
      if (!ids.length) return []
      const rows = check(await sb.from('rotas').select('*').eq('status', 'publicado').in('id', ids)) as Rota[]
      return ids.map((id) => rows.find((r) => r.id === id)).filter((r): r is Rota => !!r)
    },
    async facetasRotas() {
      const rows = check(await sb.from('rotas').select('estado,regiao,tipo_de_percurso,experiencia').eq('status', 'publicado')) as Rota[]
      return {
        estados: uniqSorted(rows.map((r) => r.estado)),
        regioes: uniqSorted(rows.map((r) => r.regiao)),
        tipos: uniqSorted(rows.map((r) => r.tipo_de_percurso)),
        experiencias: uniqSorted(rows.map((r) => r.experiencia)),
      }
    },
    async listArtigos(f = {}) {
      const page = f.page ?? 1
      const pageSize = f.pageSize ?? 12
      let q = sb.from('artigos').select('*', { count: 'exact' }).eq('status', 'publicado')
      if (f.categoria) q = q.eq('categoria_id', (await catId(f.categoria))!)
      const res = await q.order('data_publicacao', { ascending: false }).range((page - 1) * pageSize, page * pageSize - 1)
      const items = check(res) as Artigo[]
      return { items, total: res.count ?? items.length, page, pageSize }
    },
    async getArtigo(slug) {
      return check(await sb.from('artigos').select('*').eq('status', 'publicado').eq('slug', slug).maybeSingle()) as Artigo | null
    },
    async getArtigosByIds(ids) {
      if (!ids.length) return []
      const rows = check(await sb.from('artigos').select('*').eq('status', 'publicado').in('id', ids)) as Artigo[]
      return ids.map((id) => rows.find((r) => r.id === id)).filter((r): r is Artigo => !!r)
    },

    getSession: session,
    async signIn(email, password) {
      const { error } = await sb.auth.signInWithPassword({ email, password })
      if (error) throw new Error(error.message === 'Invalid login credentials' ? 'E-mail ou senha incorretos.' : error.message)
      const s = await session()
      if (!s?.isAdmin) {
        await sb.auth.signOut()
        throw new Error('Esta conta não tem permissão de administrador.')
      }
      return s
    },
    async signOut() {
      await sb.auth.signOut()
    },
    async stats() {
      const count = async (table: string, status?: string) => {
        let q = sb.from(table).select('id', { count: 'exact', head: true })
        if (status) q = q.eq('status', status)
        const { count: c, error } = await q
        if (error) throw new Error(error.message)
        return c ?? 0
      }
      const [destinos, rotas, artigos, categorias, ...st] = await Promise.all([
        count('destinos'), count('rotas'), count('artigos'), count('categorias'),
        count('destinos', 'publicado'), count('rotas', 'publicado'), count('artigos', 'publicado'),
        count('destinos', 'rascunho'), count('rotas', 'rascunho'), count('artigos', 'rascunho'),
      ])
      return { destinos, rotas, artigos, categorias, publicados: st[0] + st[1] + st[2], rascunhos: st[3] + st[4] + st[5] }
    },
    async adminList<K extends AdminTable>(table: K) {
      const order = table === 'categorias' ? 'ordem' : table === 'artigos' ? 'data_atualizacao' : 'nome'
      return check(await sb.from(table).select('*').order(order, { ascending: order !== 'data_atualizacao' })) as AdminEntityMap[K][]
    },
    async adminGet<K extends AdminTable>(table: K, id: string) {
      return check(await sb.from(table).select('*').eq('id', id).maybeSingle()) as AdminEntityMap[K] | null
    },
    async adminSave<K extends AdminTable>(table: K, item: AdminEntityMap[K]) {
      const row = { ...item } as Record<string, unknown>
      delete row.data_criacao
      if ('data_atualizacao' in row) delete row.data_atualizacao // definido por trigger
      const saved = check(await sb.from(table).upsert(row).select('*').single()) as AdminEntityMap[K]
      if (table === 'categorias') catCache = null
      return saved
    },
    async adminDelete(table, id) {
      check(await sb.from(table).delete().eq('id', id))
      if (table === 'categorias') catCache = null
    },
    async saveConfig(c) {
      return check(await sb.from('configuracoes').upsert(c).select('*').single()) as Configuracoes
    },
    async uploadImage(file, folder) {
      const blob = await compressImage(file)
      const base = normalize(file.name.replace(/\.[^.]+$/, '')).replace(/[^a-z0-9]+/g, '-').slice(0, 40) || 'imagem'
      const path = `${folder}/${uid()}-${base}.webp`
      const { error } = await sb.storage.from(MEDIA_BUCKET).upload(path, blob, { contentType: 'image/webp', cacheControl: '31536000' })
      if (error) throw new Error(`Falha no envio da imagem: ${error.message}`)
      return sb.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl
    },
  }
}
