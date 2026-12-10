import { Helmet } from 'react-helmet-async'
import { useLocation } from 'react-router-dom'
import { config } from '../lib/config'

interface Props {
  title?: string
  description?: string
  image?: string | null
  type?: 'website' | 'article' | 'place'
  jsonLd?: Record<string, unknown> | Record<string, unknown>[]
  noindex?: boolean
}

/** Título, descrição, canônica, Open Graph, Twitter Card e dados estruturados por página. */
export function Seo({ title, description, image, type = 'website', jsonLd, noindex }: Props) {
  const { pathname } = useLocation()
  const fullTitle = title ? `${title} | BoraSamuca` : 'BoraSamuca — Guia de viagens, estradas e destinos'
  const desc = description?.slice(0, 160) || 'Descubra destinos, conheça caminhos e encontre informações para sua próxima aventura.'
  const url = config.siteUrl + pathname
  const img = image && !image.startsWith('data:') ? (image.startsWith('http') ? image : config.siteUrl + image) : config.siteUrl + '/og-default.png'
  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      <link rel="canonical" href={url} />
      {noindex && <meta name="robots" content="noindex,nofollow" />}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content={type === 'article' ? 'article' : 'website'} />
      <meta property="og:image" content={img} />
      <meta property="og:locale" content="pt_BR" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={desc} />
      <meta name="twitter:image" content={img} />
      {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
    </Helmet>
  )
}
