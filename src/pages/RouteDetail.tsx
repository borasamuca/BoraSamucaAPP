import { useMemo } from 'react'
import { useParams } from 'react-router-dom'
import { FavoriteButton, ShareButton } from '../components/Actions'
import { DetailHero } from '../components/DetailHero'
import { IconClock, IconFood, IconFuel, IconInfo, IconNavigate, IconPin, IconRoute, IconRuler, IconShield, IconStop, IconSignpost } from '../components/Icons'
import { MapView } from '../components/MapView'
import { Seo } from '../components/Seo'
import { DemoBadge, EmptyState, ErrorState, Spinner } from '../components/States'
import { useQuery } from '../hooks/useQuery'
import { directionsUrl } from '../lib/maps'
import { formatDate, formatKm, haversineKm, ufName } from '../lib/utils'
import { api } from '../services/api'
import type { Coordenada, TipoParada } from '../types'

export const PARADA_LABEL: Record<TipoParada, string> = {
  interesse: 'Ponto de interesse', abastecimento: 'Abastecimento', alimentacao: 'Alimentação', parada: 'Ponto de parada',
}
const PARADA_ICON = { interesse: IconPin, abastecimento: IconFuel, alimentacao: IconFood, parada: IconStop }

export default function RouteDetail() {
  const { slug = '' } = useParams()
  const { data: r, loading, error, reload } = useQuery(`rota:${slug}`, () => api.getRota(slug))

  const line = useMemo<Coordenada[]>(() => {
    if (!r) return []
    if (r.coordenadas?.length > 1) return r.coordenadas
    return [r.origem_coord, r.destino_coord].filter((c): c is Coordenada => !!c)
  }, [r])

  if (loading) return <Spinner />
  if (error) return <div className="container-page py-10"><ErrorState error={error} onRetry={reload} /></div>
  if (!r) return <div className="container-page py-10"><Seo title="Rota não encontrada" noindex /><EmptyState title="Rota não encontrada" action={{ to: '/rotas', label: 'Ver rotas' }} /></div>

  const stopsWithCoord = r.pontos_de_parada.filter((p) => p.latitude != null && p.longitude != null)
  const tracedOnly = r.coordenadas?.length > 1
  const straight = r.origem_coord && r.destino_coord ? haversineKm(r.origem_coord, r.destino_coord) : null
  const fav = { tipo: 'rota' as const, id: r.id, slug: r.slug, nome: r.nome, subtitulo: `${r.origem} → ${r.destino}`, imagem: r.imagem?.url ?? null, icone: 'estrada' }
  const groups = (['interesse', 'abastecimento', 'alimentacao', 'parada'] as TipoParada[])
    .map((t) => ({ t, items: r.pontos_de_parada.filter((p) => p.tipo === t) })).filter((g) => g.items.length)

  const pins = [
    ...(r.origem_coord ? [{ id: 'o', ...r.origem_coord, label: `Origem: ${r.origem}`, tone: 'mata' as const }] : []),
    ...(r.destino_coord ? [{ id: 'd', ...r.destino_coord, label: `Destino: ${r.destino}` }] : []),
    ...stopsWithCoord.map((p, i) => ({ id: 's' + i, lat: p.latitude!, lng: p.longitude!, label: p.nome, tone: 'oliva' as const, small: true })),
  ]

  return (
    <article>
      <Seo title={`${r.nome}: ${r.origem} → ${r.destino}`} description={r.descricao} image={r.imagem?.url} type="article"
        jsonLd={{ '@context': 'https://schema.org', '@type': 'TouristTrip', name: r.nome, description: r.descricao,
          itinerary: { '@type': 'ItemList', itemListElement: [r.origem, ...r.pontos_de_parada.map((p) => p.nome), r.destino].map((n, i) => ({ '@type': 'ListItem', position: i + 1, name: n })) } }} />
      <DetailHero image={r.imagem} seed={r.id} icon="estrada" label={r.nome} fav={fav} shareText={`${r.origem} → ${r.destino}`} fallback="/rotas" />

      <div className="container-page relative -mt-6 md:mt-0">
        <header className="rounded-3xl bg-areia-50 p-5 shadow-card md:-mt-16 md:p-7 lg:mr-[364px]">
          <div className="flex flex-wrap gap-2"><span className="tag">Rota · {ufName(r.estado)}</span>{r.regiao && <span className="tag">{r.regiao}</span>}{r.demo && <DemoBadge />}</div>
          <h1 className="mt-2 text-2xl font-extrabold leading-tight text-mata md:text-4xl">{r.nome}</h1>
          <p className="mt-1 text-[15px] font-semibold text-grafite/85">{r.origem} <span className="text-sol-600">→</span> {r.destino}</p>
          <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat icon={IconRuler} label="Distância total" value={r.distancia_km != null ? formatKm(r.distancia_km) : 'A confirmar'} />
            <Stat icon={IconClock} label="Tempo estimado" value={r.duracao_estimada ?? 'A confirmar'} />
            <Stat icon={IconRoute} label="Tipo de percurso" value={r.tipo_de_percurso ?? 'A confirmar'} />
            <Stat icon={IconSignpost} label="Experiência" value={r.experiencia ?? '—'} />
          </dl>
          <div className="mt-4 flex gap-2">
            {r.destino_coord && <a href={directionsUrl(r.destino_coord, r.origem_coord ?? undefined)} target="_blank" rel="noopener noreferrer" className="btn-action flex-1"><IconNavigate size={17} /> Abrir navegação</a>}
            <FavoriteButton fav={fav} variant="icon" className="h-11 w-11 border border-areia-300" />
            <ShareButton title={r.nome} variant="icon" className="h-11 w-11 border border-areia-300" />
          </div>
        </header>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="min-w-0 space-y-7">
            <section aria-labelledby="desc">
              <h2 id="desc" className="section-title">Sobre a rota</h2>
              <div className="mt-2 text-[15.5px] leading-7 text-grafite/85">{r.descricao.split(/\n{2,}/).map((p, i) => <p key={i} className="mb-3">{p}</p>)}</div>
            </section>

            <section aria-labelledby="cond">
              <h2 id="cond" className="section-title mb-3">Condições conhecidas da estrada</h2>
              {r.condicoes_estrada ? (
                <div className="rounded-2xl bg-areia-50 p-4 shadow-card">
                  <p className="whitespace-pre-line text-sm text-grafite/90">{r.condicoes_estrada}</p>
                  <p className="mt-2 text-xs font-semibold text-oliva">{r.condicoes_atualizadas_em ? `Informação de ${formatDate(r.condicoes_atualizadas_em)}.` : 'Data da informação não registrada.'} Condições mudam com frequência.</p>
                </div>
              ) : (
                <p className="flex gap-2 rounded-2xl bg-areia-50 p-4 text-sm text-grafite/75 shadow-card"><IconInfo size={18} className="mt-0.5 shrink-0 text-oliva" />Ainda não há informações verificadas sobre as condições desta estrada. Consulte fontes oficiais (DNIT, PRF, órgãos estaduais) antes de viajar.</p>
              )}
            </section>

            <section aria-labelledby="paradas">
              <h2 id="paradas" className="section-title mb-3">Pontos no percurso</h2>
              {groups.length ? (
                <div className="space-y-4">
                  {groups.map(({ t, items }) => {
                    const Icon = PARADA_ICON[t]
                    return (
                      <div key={t}>
                        <h3 className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-oliva"><Icon size={17} />{PARADA_LABEL[t]}</h3>
                        <ol className="relative space-y-2 border-l-2 border-dashed border-sol pl-5">
                          {items.map((p, i) => (
                            <li key={i} className="relative rounded-xl bg-areia-50 p-3 shadow-card">
                              <span className="absolute -left-[27px] top-4 h-3 w-3 rounded-full border-2 border-areia bg-mata" aria-hidden />
                              <p className="font-semibold text-mata">{p.nome}</p>
                              {p.descricao && <p className="mt-0.5 text-sm text-grafite/80">{p.descricao}</p>}
                            </li>
                          ))}
                        </ol>
                      </div>
                    )
                  })}
                </div>
              ) : <p className="text-sm text-grafite/70">Nenhum ponto de parada, abastecimento ou alimentação cadastrado ainda.</p>}
            </section>

            {r.recomendacoes && (
              <section aria-labelledby="rec">
                <h2 id="rec" className="section-title mb-3">Recomendações</h2>
                <div className="flex gap-3 rounded-2xl border-l-4 border-sol bg-areia-50 p-4 shadow-card">
                  <IconShield size={20} className="mt-0.5 shrink-0 text-oliva" />
                  <p className="whitespace-pre-line text-sm text-grafite/90">{r.recomendacoes}</p>
                </div>
              </section>
            )}
            <p className="text-xs text-grafite/55">Última atualização: {formatDate(r.data_atualizacao)}.</p>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <section className="overflow-hidden rounded-2xl bg-areia-50 shadow-card" aria-label="Mapa da rota">
              {line.length ? (
                <MapView className="h-72 lg:h-96" pins={pins} lines={[{ points: line, dashed: !tracedOnly }]} fit={[...line, ...stopsWithCoord.map((p) => ({ lat: p.latitude!, lng: p.longitude! }))]} label={`Mapa da rota ${r.nome}`} />
              ) : <div className="grid h-40 place-items-center text-sm text-grafite/60">Mapa da rota não cadastrado</div>}
              <p className="p-3 text-xs text-grafite/60">
                {tracedOnly ? 'Traçado cadastrado pela equipe.' : 'Linha pontilhada liga origem e destino apenas como referência visual; não representa o traçado da estrada.'}
                {straight != null && !tracedOnly && <> Distância em linha reta: {formatKm(straight)}.</>}
              </p>
            </section>
          </aside>
        </div>
      </div>
    </article>
  )
}

function Stat({ icon: Icon, label, value }: { icon: React.ComponentType<{ size?: number; className?: string }>; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-areia-300 bg-white/60 p-3">
      <dt className="flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-wide text-oliva"><Icon size={14} />{label}</dt>
      <dd className="mt-1 text-sm font-semibold capitalize text-grafite">{value}</dd>
    </div>
  )
}
