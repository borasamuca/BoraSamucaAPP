import { Link } from 'react-router-dom'
import { ArticleOverlayCard, DestinationCard, FeaturedCard, RouteCard } from '../components/Cards'
import { CategoryIcon } from '../components/CategoryIcon'
import { IconArrowRight, IconCompass, IconPin } from '../components/Icons'
import { Logo } from '../components/Logo'
import { SearchBox } from '../components/SearchBox'
import { SectionHeader } from '../components/Section'
import { Seo } from '../components/Seo'
import { EmptyState, ErrorState, SkeletonCard } from '../components/States'
import { useCategorias, useConfig } from '../hooks/useConfig'
import { useQuery } from '../hooks/useQuery'
import { api } from '../services/api'
import montanha from '../assets/montanha.png'

const SEARCH_HINTS = ['cachoeiras...', 'estradas cênicas...', 'praias...', 'trilhas...', 'cidades históricas...', 'mirantes...']

export default function Home() {
  const { data: cfg } = useConfig()
  const cats = useCategorias('destino')
  const artCats = useCategorias('artigo')
  const featured = useQuery('home:destaques', () => api.getDestinosDestaque())
  const rotas = useQuery(cfg ? `home:rotas:${cfg.home_rotas.join(',')}` : null, async () => {
    const chosen = await api.getRotasByIds(cfg!.home_rotas)
    return chosen.length ? chosen : (await api.listRotas({ pageSize: 6 })).items
  })
  const artigos = useQuery(cfg ? `home:artigos:${cfg.home_artigos.join(',')}` : null, async () => {
    const chosen = await api.getArtigosByIds(cfg!.home_artigos)
    const recent = (await api.listArtigos({ pageSize: 4 })).items
    return { chosen, recent }
  })
  const mais = useQuery('home:mais', () => api.listDestinos({ ordenacao: 'recentes', pageSize: 6 }))

  const catById = new Map([...(cats.data ?? []), ...(artCats.data ?? [])].map((c) => [c.id, c]))
  const featuredIds = new Set(featured.data?.map((d) => d.id))
  const descubra = mais.data?.items.filter((d) => !featuredIds.has(d.id)).slice(0, 3) ?? []
  const [hero, ...restFeatured] = featured.data ?? []

  return (
    <>
      <Seo jsonLd={{
        '@context': 'https://schema.org', '@type': 'WebSite', name: 'BoraSamuca', url: location.origin,
        potentialAction: { '@type': 'SearchAction', target: `${location.origin}/busca?q={search_term_string}`, 'query-input': 'required name=search_term_string' },
      }} />

      {/* Cabeçalho */}
      <section className="relative overflow-hidden bg-gradient-to-b from-areia-50/70 to-transparent">
        <div className="container-page pb-4 pt-4 md:pb-8 md:pt-12">
          <div className="mb-4 flex items-center justify-between md:hidden">
            <Logo className="h-11" />
            <Link to="/mapa" aria-label="Destinos perto de mim no mapa" className="grid h-11 w-11 place-items-center rounded-full border border-areia-300 bg-areia-50 text-mata shadow-card"><IconPin size={20} /></Link>
          </div>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="anim-rise text-[26px] font-extrabold leading-tight text-mata md:text-5xl">Olá! <span className="relative inline-block whitespace-nowrap">Bora viajar?
                <svg viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden className="brush-line absolute -bottom-1.5 left-0 h-2.5 w-full md:-bottom-2.5 md:h-3.5">
                  <path d="M3 8c40-5 90-7 194-3" fill="none" stroke="#F4B000" strokeWidth="5" strokeLinecap="round" />
                </svg>
              </span></h1>
              <p className="anim-rise mt-1 text-[15px] text-grafite/80 md:text-xl" style={{ '--d': '90ms' } as React.CSSProperties}>Encontre os melhores lugares para você ir!</p>
            </div>
            <img src={montanha} alt="" aria-hidden className="anim-mountain h-11 w-auto shrink-0 md:h-16" />
          </div>
          <div className="anim-rise" style={{ '--d': '180ms' } as React.CSSProperties}><SearchBox className="mt-5 md:mt-8 md:max-w-2xl" hints={SEARCH_HINTS} /></div>
        </div>
      </section>

      <div className="container-page space-y-10 md:space-y-14">
        {/* Em destaque */}
        <section aria-labelledby="destaque">
          <SectionHeader id="destaque" title="Em destaque" to="/explorar" />
          {featured.error ? <ErrorState error={featured.error} onRetry={featured.reload} /> : featured.loading ? (
            <SkeletonCard className="aspect-[4/3] sm:aspect-[16/10]" />
          ) : !hero ? (
            <EmptyState title="Nenhum destino em destaque ainda" text="Os destinos escolhidos pela equipe aparecerão aqui." action={{ to: '/explorar', label: 'Explorar destinos' }} />
          ) : (
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="lg:col-span-2"><FeaturedCard d={hero} cat={catById.get(hero.categoria_id ?? '')} eager /></div>
              {restFeatured.length > 0 && (
                <div className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 lg:mx-0 lg:grid lg:grid-rows-2 lg:gap-4 lg:overflow-visible lg:px-0">
                  {restFeatured.slice(0, 3).map((d, i) => (
                    <div key={d.id} className={'w-[78vw] max-w-sm shrink-0 snap-start lg:h-full lg:min-h-0 lg:w-auto lg:max-w-none' + (i === 2 ? ' lg:hidden' : '')}>
                      <FeaturedCard d={d} cat={catById.get(d.categoria_id ?? '')} compact />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Categorias */}
        <section aria-labelledby="categorias">
          <SectionHeader id="categorias" title="Explore por categoria" to="/explorar" />
          {cats.error ? <ErrorState error={cats.error} onRetry={cats.reload} /> : (
            <ul className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1 md:mx-0 md:grid md:grid-cols-9 md:overflow-visible md:px-0">
              {(cats.data ?? Array.from({ length: 9 }, () => null)).map((c, i) => (
                <li key={c?.id ?? i} className="shrink-0">
                  {c ? (
                    <Link to={`/explorar?categoria=${c.slug}`} data-reveal className="group flex w-[76px] flex-col items-center gap-1.5 text-center md:w-full">
                      <span className="grid h-[68px] w-[68px] place-items-center rounded-2xl border border-areia-300 bg-areia-50 text-mata shadow-card transition duration-300 group-hover:-translate-y-1 group-hover:rotate-[-4deg] group-hover:border-mata group-active:scale-90 group-hover:bg-mata group-hover:text-sol">
                        <span className="wiggle grid place-items-center"><CategoryIcon name={c.icone} size={30} /></span>
                      </span>
                      <span className="text-[11.5px] font-semibold leading-tight text-grafite/85">{c.nome}</span>
                    </Link>
                  ) : <SkeletonCard className="h-[68px] w-[68px]" />}
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Rotas */}
        <section aria-labelledby="rotas">
          <SectionHeader id="rotas" title="Rotas para explorar" to="/rotas" />
          {rotas.error ? <ErrorState error={rotas.error} onRetry={rotas.reload} /> : rotas.loading || !rotas.data ? (
            <div className="grid gap-4 sm:grid-cols-3"><SkeletonCard /><SkeletonCard className="hidden h-64 sm:block" /><SkeletonCard className="hidden h-64 sm:block" /></div>
          ) : rotas.data.length === 0 ? (
            <EmptyState title="Nenhuma rota publicada ainda" />
          ) : (
            <div className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
              {rotas.data.slice(0, 6).map((r) => <RouteCard key={r.id} r={r} wide />)}
            </div>
          )}
        </section>

        {/* Dicas */}
        <section aria-labelledby="dicas">
          <SectionHeader id="dicas" title="Dicas de viagem" to="/dicas" />
          {artigos.error ? <ErrorState error={artigos.error} onRetry={artigos.reload} /> : !artigos.data ? (
            <div className="grid gap-4 lg:grid-cols-3"><SkeletonCard className="aspect-[16/10]" /><SkeletonCard className="hidden aspect-[16/10] lg:block" /><SkeletonCard className="hidden aspect-[16/10] lg:block" /></div>
          ) : (() => {
            const { chosen, recent } = artigos.data
            const list = [...chosen, ...recent.filter((a) => !chosen.some((c) => c.id === a.id))].slice(0, 4)
            if (!list.length) return <EmptyState title="Nenhuma dica publicada ainda" />
            return (
              <div className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-4 lg:overflow-visible lg:px-0">
                {list.map((a, i) => (
                  <div key={a.id} className={'w-[78vw] max-w-sm shrink-0 snap-start lg:w-auto lg:max-w-none' + (i === 3 ? ' lg:hidden' : '')}>
                    <ArticleOverlayCard a={a} cat={catById.get(a.categoria_id ?? '')} />
                  </div>
                ))}
              </div>
            )
          })()}
        </section>

        {/* Descubra mais */}
        {descubra.length > 0 && (
          <section aria-labelledby="descubra">
            <SectionHeader id="descubra" title="Descubra mais" to="/explorar" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {descubra.map((d) => <DestinationCard key={d.id} d={d} cat={catById.get(d.categoria_id ?? '')} />)}
            </div>
          </section>
        )}

        {/* Chamada */}
        <Link to="/mapa" className="group flex items-center gap-4 rounded-2xl bg-mata p-5 text-areia-50 shadow-card md:p-7">
          <IconCompass size={40} className="shrink-0 text-areia-50" />
          <div className="flex-1">
            <p className="text-lg font-bold md:text-xl">Bora descobrir mais?</p>
            <p className="text-sm text-areia-50/75">Abra o mapa e veja o que existe perto de você.</p>
          </div>
          <span className="grid h-11 w-11 place-items-center rounded-full bg-sol text-grafite transition group-hover:translate-x-1"><IconArrowRight size={20} /></span>
        </Link>
      </div>
    </>
  )
}
