import { Link, useParams } from 'react-router-dom'
import { ShareButton } from '../components/Actions'
import { ArticleRow } from '../components/Cards'
import { DetailHero } from '../components/DetailHero'
import { IconClock } from '../components/Icons'
import { SafeHtml } from '../components/SafeHtml'
import { Seo } from '../components/Seo'
import { DemoBadge, EmptyState, ErrorState, Spinner } from '../components/States'
import { useCategorias } from '../hooks/useConfig'
import { useQuery } from '../hooks/useQuery'
import { formatDate, readingTime } from '../lib/utils'
import { api } from '../services/api'

export default function ArticleDetail() {
  const { slug = '' } = useParams()
  const { data: a, loading, error, reload } = useQuery(`artigo:${slug}`, () => api.getArtigo(slug))
  const cats = useCategorias('artigo')
  const related = useQuery(a ? `artigo:rel:${a.id}` : null, async () => {
    const cat = cats.data?.find((c) => c.id === a!.categoria_id)
    const same = cat ? (await api.listArtigos({ categoria: cat.slug, pageSize: 4 })).items : []
    const recent = (await api.listArtigos({ pageSize: 6 })).items
    return [...same, ...recent].filter((x, i, arr) => x.id !== a!.id && arr.findIndex((y) => y.id === x.id) === i).slice(0, 3)
  })

  if (loading) return <Spinner />
  if (error) return <div className="container-page py-10"><ErrorState error={error} onRetry={reload} /></div>
  if (!a) return <div className="container-page py-10"><Seo title="Artigo não encontrado" noindex /><EmptyState title="Artigo não encontrado" action={{ to: '/dicas', label: 'Ver dicas' }} /></div>

  const cat = cats.data?.find((c) => c.id === a.categoria_id)
  const catById = new Map(cats.data?.map((c) => [c.id, c]))

  return (
    <article>
      <Seo title={a.titulo} description={a.resumo} image={a.imagem_de_capa?.url} type="article"
        jsonLd={{
          '@context': 'https://schema.org', '@type': 'Article', headline: a.titulo, description: a.resumo,
          datePublished: a.data_publicacao, dateModified: a.data_atualizacao, author: { '@type': 'Organization', name: a.autor },
          publisher: { '@type': 'Organization', name: 'BoraSamuca' }, articleSection: cat?.nome,
          image: a.imagem_de_capa?.url && !a.imagem_de_capa.url.startsWith('data:') ? a.imagem_de_capa.url : undefined,
        }} />
      <DetailHero image={a.imagem_de_capa} seed={a.id} icon={cat?.icone} label={a.titulo} shareText={a.resumo} fallback="/dicas" whole />

      <div className="container-page relative -mt-6 md:mt-0">
        <div className="mx-auto max-w-[720px]">
          <header className="rounded-3xl bg-areia-50 p-5 shadow-card md:-mt-20 md:p-8">
            <div className="flex flex-wrap items-center gap-2">
              {cat && <Link to={`/dicas?categoria=${cat.slug}`} className="tag hover:bg-oliva/25">{cat.nome}</Link>}
              {a.demo && <DemoBadge />}
            </div>
            <h1 className="mt-2 text-[26px] font-extrabold leading-tight text-mata md:text-4xl">{a.titulo}</h1>
            {a.subtitulo && <p className="mt-2 text-base text-grafite/75 md:text-lg">{a.subtitulo}</p>}
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-grafite/65">
              <span>Por {a.autor}</span>
              {a.data_publicacao && <time dateTime={a.data_publicacao}>{formatDate(a.data_publicacao)}</time>}
              <span className="inline-flex items-center gap-1"><IconClock size={13} />{readingTime(a.conteudo)} min de leitura</span>
              <ShareButton title={a.titulo} text={a.resumo} variant="icon" className="ml-auto" />
            </div>
          </header>

          <SafeHtml html={a.conteudo} className="prose-bs mt-8" />
          {a.data_atualizacao && a.data_atualizacao !== a.data_publicacao && (
            <p className="mt-6 text-xs text-grafite/55">Atualizado em {formatDate(a.data_atualizacao)}.</p>
          )}
          <div className="mt-8 flex items-center justify-between rounded-2xl bg-areia-50 p-4 shadow-card">
            <p className="text-sm font-semibold text-mata">Gostou? Compartilhe com quem vai pegar a estrada.</p>
            <ShareButton title={a.titulo} text={a.resumo} variant="icon" />
          </div>
        </div>

        {related.data && related.data.length > 0 && (
          <section className="mx-auto mt-12 max-w-[720px]" aria-labelledby="rel">
            <h2 id="rel" className="section-title mb-4">Leia também</h2>
            <div className="space-y-3">{related.data.map((x) => <ArticleRow key={x.id} a={x} cat={catById.get(x.categoria_id ?? '')} />)}</div>
          </section>
        )}
      </div>
    </article>
  )
}
