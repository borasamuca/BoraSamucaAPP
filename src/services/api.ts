import { supabase } from '../lib/supabase'
import { localProvider } from './providers/localProvider'
import { createSupabaseProvider } from './providers/supabaseProvider'
import type { DataProvider } from './types'

/** Ponto único de acesso aos dados. As páginas nunca falam direto com o banco. */
export const api: DataProvider = supabase ? createSupabaseProvider(supabase) : localProvider
export type * from './types'
