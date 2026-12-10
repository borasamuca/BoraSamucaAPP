export type Status = 'publicado' | 'rascunho'
export type CategoriaTipo = 'destino' | 'artigo'

export interface Categoria {
  id: string
  nome: string
  slug: string
  descricao: string | null
  icone: string // chave de ícone (ver components/CategoryIcon)
  ordem: number
  status: Status
  tipo: CategoriaTipo
}

export interface Imagem {
  url: string
  alt: string
  credito?: string
}

/** Informações úteis: todas opcionais, exibidas apenas quando preenchidas. */
export interface InformacoesUteis {
  endereco?: string
  distancias_referencia?: string
  horarios?: string
  valor_entrada?: string
  agendamento?: string
  infraestrutura?: string
  acessibilidade?: string
  estacionamento?: string
  alimentacao?: string
  banheiros?: string
  sinal_internet?: string
  acesso?: string
  seguranca?: string
}

export interface Destino {
  id: string
  nome: string
  slug: string
  descricao: string
  resumo: string
  cidade: string
  estado: string // UF
  pais: string
  latitude: number | null
  longitude: number | null
  endereco: string | null
  categoria_id: string | null
  experiencias: string[]
  imagem_principal: Imagem | null
  galeria: Imagem[]
  informacoes_uteis: InformacoesUteis
  destaque: boolean
  destaque_ordem: number
  demo: boolean
  status: Status
  data_criacao: string
  data_atualizacao: string
  info_verificada_em: string | null
}

export type TipoParada = 'interesse' | 'abastecimento' | 'alimentacao' | 'parada'

export interface PontoParada {
  nome: string
  tipo: TipoParada
  descricao?: string
  latitude?: number | null
  longitude?: number | null
}

export interface Coordenada { lat: number; lng: number }

export interface Rota {
  id: string
  nome: string
  slug: string
  descricao: string
  origem: string
  destino: string
  origem_coord: Coordenada | null
  destino_coord: Coordenada | null
  distancia_km: number | null
  duracao_estimada: string | null
  estado: string
  regiao: string | null
  tipo_de_percurso: string | null // ex.: asfalto, misto, terra
  experiencia: string | null // ex.: litorânea, serra, sertão
  condicoes_estrada: string | null
  condicoes_atualizadas_em: string | null
  recomendacoes: string | null
  pontos_de_parada: PontoParada[]
  imagem: Imagem | null
  coordenadas: Coordenada[] // traçado (opcional)
  destaque: boolean
  demo: boolean
  status: Status
  data_criacao: string
  data_atualizacao: string
}

export interface Artigo {
  id: string
  titulo: string
  subtitulo: string | null
  slug: string
  resumo: string
  conteudo: string // HTML (sanitizado na exibição)
  imagem_de_capa: Imagem | null
  categoria_id: string | null
  autor: string
  destaque: boolean
  demo: boolean
  status: Status
  data_publicacao: string | null
  data_atualizacao: string
}

export interface RedesSociais {
  instagram?: string
  youtube?: string
  tiktok?: string
  facebook?: string
}

export interface Configuracoes {
  id: string
  nome_do_projeto: string
  descricao: string
  slogan: string
  sobre: string
  objetivo: string
  logo: string | null
  redes_sociais: RedesSociais
  informacoes_de_contato: { email?: string; whatsapp?: string; cidade?: string }
  politica_privacidade: string
  termos_de_uso: string
  creditos: string
  home_artigos: string[] // ids de artigos destacados na home
  home_rotas: string[] // ids de rotas destacadas na home
}

export interface Administrador {
  id: string
  nome: string
  email: string
  permissoes: string[]
  status: 'ativo' | 'inativo'
}

export interface DashboardStats {
  destinos: number
  rotas: number
  artigos: number
  categorias: number
  publicados: number
  rascunhos: number
}
