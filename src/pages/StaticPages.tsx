import { Link } from 'react-router-dom'
import { Logo } from '../components/Logo'
import { SafeHtml } from '../components/SafeHtml'
import { PageHeader } from '../components/Section'
import { Seo } from '../components/Seo'
import { EmptyState, Spinner } from '../components/States'
import { useConfig } from '../hooks/useConfig'

export function About() {
  const { data: cfg, loading } = useConfig()
  if (loading || !cfg) return <Spinner />
  return (
    <>
      <Seo title="Sobre o BoraSamuca" description={cfg.descricao} />
      <PageHeader title="Sobre o BoraSamuca" narrow />
      <div className="container-page mt-6 max-w-3xl">
        <div className="rounded-3xl bg-mata p-7 text-center text-areia-50 shadow-card md:p-10">
          <Logo variant="light" className="mx-auto h-16 md:h-20" />
          <p className="brush mt-5 text-3xl leading-snug text-sol md:text-4xl">{cfg.slogan}</p>
        </div>
        <section className="mt-8">
          <h2 className="section-title">O projeto</h2>
          <p className="mt-2 whitespace-pre-line text-[16px] leading-7 text-grafite/85">{cfg.sobre}</p>
        </section>
        <section className="mt-8">
          <h2 className="section-title">Nosso objetivo</h2>
          <p className="mt-2 whitespace-pre-line text-[16px] leading-7 text-grafite/85">{cfg.objetivo}</p>
        </section>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/explorar" className="btn-primary">Explorar destinos</Link>
          <Link to="/mapa" className="btn-ghost">Abrir o mapa</Link>
        </div>
      </div>
    </>
  )
}

export function LegalPage({ kind }: { kind: 'privacidade' | 'termos' }) {
  const { data: cfg, loading } = useConfig()
  if (loading || !cfg) return <Spinner />
  const title = kind === 'privacidade' ? 'Política de privacidade' : 'Termos de uso'
  const html = kind === 'privacidade' ? cfg.politica_privacidade : cfg.termos_de_uso
  return (
    <>
      <Seo title={title} />
      <PageHeader title={title} narrow />
      <div className="container-page mt-6 max-w-3xl">
        {html ? <SafeHtml html={html} className="prose-bs" /> : <EmptyState title="Conteúdo em preparação" />}
      </div>
    </>
  )
}

export function NotFound() {
  return (
    <div className="container-page py-16">
      <Seo title="Página não encontrada" noindex />
      <p className="brush text-center text-4xl text-mata">Ops, essa estrada não leva a lugar nenhum.</p>
      <div className="mt-8"><EmptyState title="Página não encontrada" text="O endereço pode estar errado ou o conteúdo foi removido." action={{ to: '/', label: 'Voltar ao início' }} /></div>
    </div>
  )
}
