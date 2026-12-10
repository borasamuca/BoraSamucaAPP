const env = import.meta.env

export const config = {
  supabaseUrl: (env.VITE_SUPABASE_URL as string | undefined)?.trim() || '',
  supabaseAnonKey: (env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '',
  mapboxToken: (env.VITE_MAPBOX_TOKEN as string | undefined)?.trim() || '',
  siteUrl: ((env.VITE_SITE_URL as string | undefined)?.trim() || 'https://borasamuca.com.br').replace(/\/$/, ''),
}

/** Build de pré-visualização (página dentro do Claude): roteamento em memória, sem service worker. */
export const isPreviewBuild = env.VITE_PREVIEW === '1'

/** Sem Supabase configurado, o app roda em modo demonstração (dados no navegador). */
export const isDemoMode = !config.supabaseUrl || !config.supabaseAnonKey
