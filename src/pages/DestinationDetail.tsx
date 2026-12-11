import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FavoriteButton, ShareButton } from '../components/Actions'
import { DestinationCard } from '../components/Cards'
import { DetailHero } from '../components/DetailHero'
import { Gallery } from '../components/Gallery'
import {
  IconAccess, IconBuilding, IconCalendar, IconCar, IconChevronDown, IconClock, IconFood, IconInfo, IconParking, IconPin,
  IconRoute, IconShield, IconSignpost, IconTicket, IconWc, IconWifi,
} from '../components/Icons'
import { MapView } from '../components/MapView'
import { Seo } from '../components/Seo'
import { DemoBadge, EmptyState, ErrorState, Spinner } from '../components/States'
import { useCategorias } from '../hooks/useConfig'
import { useQuery } from '../hooks/useQuery'
import { directionsUrl, wazeUrl } from '../lib/maps'
import { formatDate, formatKm, haversineKm, ufName } from '../lib/utils'
import { api } from '../services/api'
import type { InformacoesUteis } from '../types'

export const INFO_FIELDS: { key: keyof InformacoesUteis; label: string; icon: React.ComponentType<{ size?: number; className?: string }> }[] = [
  { key: 'endereco', label: 'Endereço / localização', icon: IconPin },
  { key: 'distancias_referencia', label: 'Distância de cidades de referência', icon: IconRoute },
  { key: 'horarios', label: 'Horários de funcionamento', icon: IconClock },
  { key: 'valor_entrada', label: 'Valor de entrada', icon: IconTicket },
  { key: 'agendamento', label: 'Agendamento', icon: IconCalendar },
  { key: 'infraestrutura', label: 'Infraestrutura', icon: IconBuilding },
  { key: 'acessibilidade', label: 'Acessibilidade', icon: IconAccess },
  { key: 'estacionamento', label: 'Estacionamento', icon: IconParking },
  { key: 'alimentacao', label: 'Alimentação', icon: IconFood },
  { key: 'banheiros', label: 'Banheiros', icon: IconWc },
  { key: 'sinal_internet', label: 'Sinal de internet', icon: IconWifi },
  { key: 'acesso', label: 'Informações sobre o acesso', icon: IconSignpost },
  { key: 'seguranca', label: 'Recomendações de segurança', icon: IconShield },
]

export default function DestinationDetail() {
  const { slug = '' } = useParams()
  const { data: d, loading, error, reload } = useQuery(`destino:${slug}`, () => api.getDestino(slug))
  const cats = useCategorias('destino')
  const mapa = useQuery('mapa:destinos', () => api.getDestinosMapa())
  const [expanded, setExpanded] = useState(false)

  if (loading) return <Spinner />
  if (error) return <div className="container-page py-10"><ErrorState error={error} onRetry={reload} /></div>
  if (!d) return (
    <div className="container-page py-10">
      <Seo title="Destino não encontrado" noindex />
      <EmptyState title="Destino não encontrado" text="Ele pode ter sido removido ou o endereço está incorreto." action={{ to: '/explorar', label: 'Explorar destinos' }} />
    </div>
  )

  const cat = cats.data?.find((c) => c.id === d.categoria_id)
  const coord = d.latitude != null && d.longitude != null ? { lat: d.latitude, lng: d.longitude } : null
  const nav = coord ?? `${d.nome}, ${d.cidade} - ${d.estado}`
  const infos = INFO_FIELDS.filter((f) => d.informacoes_uteis?.[f.key]?.trim())
  const paragraphs = d.descricao.split(/\n{2,}/).filter(Boolean)
  const long = d.descricao.length > 420
  const proximos = coord
    ? (mapa.data ?? []).filter((x) => x.id !== d.id).map((x) => ({ x, km: haversineKm(coord, { lat: x.latitude!, lng: x.longitude! }) }))
        .sort((a, b) => a.km - b.km).slice(0, 3)
    : []
  const fav = { tipo: 'destino' as const, id: d.id, slug: d.slug, nome: d.nome, subtitulo: `${d.cidade}, ${d.estado}`, imagem: d.imagem_principal?.url ?? null, icone: cat?.icone }

  return (
    <article>
      <Seo title={`${d.nome} — ${d.cidade}, ${d.estado}`} description={d.resumo} image={d.imagem_principal?.url} type="place"
        jsonLd={{
          '@context': 'https://schema.org', '@type': 'TouristAttraction', name: d.nome, description: d.resumo,
          image: d.imagem_principal?.url && !d.imagem_principal.url.startsWith('data:') ? d.imagem_principal.url : undefined,
          address: { '@type': 'PostalAddress', addressLocality: d.cidade, addressRegion: d.estado, addressCountry: 'BR', streetAddress: d.endereco ?? undefined },
          ...(coord ? { geo: { '@type': 'GeoCoordinates', latitude: coord.lat, longitude: coord.lng } } : {}),
        }} />

      <DetailHero image={d.imagem_principal} seed={d.id} icon={cat?.icone} label={d.nome} fav={fav} shareText={d.resumo} fallback="/explorar" />

      <div className="container-page relative -mt-6 md:mt-0">
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="min-w-0">
            {/* Cabeçalho do destino */}
            <header className="rounded-3xl bg-areia-50 p-5 shadow-card md:-mt-16 md:p-7">
              <div className="flex flex-wrap items-center gap-2">
                {cat && <Link to={`/explorar?categoria=${cat.slug}`} className="tag hover:bg-oliva/25">{cat.nome}</Link>}
                {d.demo && <DemoBadge />}
              </div>
              <h1 className="mt-2 text-2xl font-extrabold leading-tight text-mata md:text-4xl">{d.nome}</h1>
              <p className="mt-1 flex items-center gap-1 text-sm font-medium text-grafite/75">
                <IconPin size={16} className="text-sol-600" />{d.cidade}, {ufName(d.estado)}{d.pais !== 'Brasil' ? ` · ${d.pais}` : ''}
              </p>
              <div className="mt-5 flex gap-2">
                <a href={directionsUrl(nav)} target="_blank" rel="noopener noreferrer" className="action-tile border-sol bg-sol/15"><IconCar /><span>Como chegar</span></a>
                <FavoriteButton fav={fav} variant="tile" />
                <ShareButton title={d.nome} text={d.resumo} variant="tile" />
              </div>
            </header>

            {/* Sobre */}
            <section className="mt-7" aria-labelledby="sobre">
              <h2 id="sobre" className="section-title">Sobre o local</h2>
              <div
                className={'mt-2 text-[15.5px] leading-7 text-grafite/85 ' + (!expanded && long ? 'max-h-48 overflow-hidden' : '')}
                style={!expanded && long ? { maskImage: 'linear-gradient(to bottom, #000 60%, transparent)', WebkitMaskImage: 'linear-gradient(to bottom, #000 60%, transparent)' } : undefined}
              >
                {paragraphs.map((p, i) => <p key={i} className="mb-3">{p}</p>)}
              </div>
              {long && (
                <button onClick={() => setExpanded((e) => !e)} aria-expanded={expanded} className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-mata">
                  {expanded ? 'Ver menos' : 'Ver mais'} <IconChevronDown size={16} className={expanded ? 'rotate-180' : ''} />
                </button>
              )}
            </section>

            {d.galeria.length > 0 && (
              <section className="mt-7" aria-labelledby="galeria">
                <h2 id="galeria" className="section-title mb-3">Galeria</h2>
                <Gallery images={d.galeria} title={d.nome} />
              </section>
            )}

            <section className="mt-7" aria-labelledby="infos">
              <h2 id="infos" className="section-title mb-3">Informações úteis</h2>
              {infos.length ? (
                <dl className="divide-y divide-areia-300 overflow-hidden rounded-2xl bg-areia-50 shadow-card">
                  {infos.map(({ key, label, icon: Icon }) => (
                    <div key={key} className="flex gap-3 px-4 py-3.5">
                      <Icon size={20} className="mt-0.5 shrink-0 text-oliva" />
                      <div className="min-w-0">
                        <dt className="text-xs font-bold uppercase tracking-wide text-oliva">{label}</dt>
                        <dd className="mt-0.5 whitespace-pre-line text-sm text-grafite/90">{d.informacoes_uteis[key]}</dd>
                      </div>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="flex gap-2 rounded-2xl bg-areia-50 p-4 text-sm text-grafite/75 shadow-card">
                  <IconInfo size={18} className="mt-0.5 shrink-0 text-oliva" />
                  As informações práticas deste destino (horários, valores, estrutura e acesso) ainda não foram cadastradas. Confirme com os responsáveis pelo local antes de ir.
                </p>
              )}
              <p className="mt-3 text-xs text-grafite/60">
                {d.info_verificada_em ? <>Informações verificadas em {formatDate(d.info_verificada_em)}. </> : null}
                Última atualização da página: {formatDate(d.data_atualizacao)}. Condições podem mudar; confirme antes de viajar.
              </p>
            </section>
          </div>

          {/* Coluna lateral: como chegar + mapa */}
          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start lg:pt-6">
            <section className="overflow-hidden rounded-2xl bg-areia-50 shadow-card" aria-labelledby="chegar">
              {coord ? (
                <MapView className="h-56" pins={[{ id: d.id, lat: coord.lat, lng: coord.lng, label: d.nome }]} center={coord} zoom={10} interactive={false} label={`Localização de ${d.nome}`} />
              ) : (
                <div className="grid h-32 place-items-center bg-areia-200 text-sm text-grafite/60">Localização no mapa não cadastrada</div>
              )}
              <div className="p-4">
                <h2 id="chegar" className="font-bold text-mata">Como chegar</h2>
                {d.endereco && <p className="mt-1 text-sm text-grafite/80">{d.endereco}</p>}
                {d.demo && coord && <p className="mt-1 text-xs text-grafite/60">Posição aproximada (conteúdo de demonstração).</p>}
                <div className="mt-3 grid gap-2">
                  <a href={directionsUrl(nav)} target="_blank" rel="noopener noreferrer" className="btn-action w-full"><IconCar size={18} /> Abrir no Google Maps</a>
                  {coord && <a href={wazeUrl(coord)} target="_blank" rel="noopener noreferrer" className="btn-ghost w-full">Abrir no Waze</a>}
                  {coord && <Link to={`/mapa?d=${d.slug}`} className="btn-ghost w-full">Ver no mapa do BoraSamuca</Link>}
                </div>
              </div>
            </section>
          </aside>
        </div>

        {proximos.length > 0 && (
          <section className="mt-10" aria-labelledby="proximos">
            <h2 id="proximos" className="section-title mb-4">Outros destinos próximos</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {proximos.map(({ x, km }) => (
                <div key={x.id} className="relative">
                  <DestinationCard d={x} cat={cats.data?.find((c) => c.id === x.categoria_id)} />
                  <span className="absolute right-3 top-3 rounded-full bg-areia-50/95 px-2.5 py-1 text-[11px] font-bold text-mata shadow">{formatKm(km)} daqui</span>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-grafite/55">Distâncias em linha reta, apenas para referência.</p>
          </section>
        )}
      </div>
    </article>
  )
}
