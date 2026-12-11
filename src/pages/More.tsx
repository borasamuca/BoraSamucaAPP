import { Link } from 'react-router-dom'
import { IconChevronRight, IconFacebook, IconHeart, IconInfo, IconInstagram, IconMail, IconPhone, IconRoute, IconShield, IconTiktok, IconYoutube, IconDownload, IconEdit } from '../components/Icons'
import { Logo } from '../components/Logo'
import { PageHeader } from '../components/Section'
import { Seo } from '../components/Seo'
import { useConfig } from '../hooks/useConfig'
import { useInstallPrompt } from '../hooks/useInstallPrompt'
import { isPreviewBuild } from '../lib/config'

export default function More() {
  const { data: cfg } = useConfig()
  const install = useInstallPrompt()
  const redes = cfg?.redes_sociais ?? {}
  const contato = cfg?.informacoes_de_contato ?? {}
  const socials = [
    { key: 'instagram', label: 'Instagram', icon: IconInstagram, url: redes.instagram },
    { key: 'youtube', label: 'YouTube', icon: IconYoutube, url: redes.youtube },
    { key: 'tiktok', label: 'TikTok', icon: IconTiktok, url: redes.tiktok },
    { key: 'facebook', label: 'Facebook', icon: IconFacebook, url: redes.facebook },
  ].filter((s) => s.url)

  return (
    <>
      <Seo title="Mais" description="Sobre o BoraSamuca, contato, redes sociais, privacidade e termos de uso." />
      <PageHeader title="Mais" narrow />
      <div className="container-page mt-5 max-w-3xl space-y-6">
        {isPreviewBuild && (
          <Link to="/admin" className="flex items-center gap-3 rounded-2xl border-2 border-sol bg-sol/20 p-4 shadow-card">
            <IconEdit className="shrink-0 text-mata" />
            <span className="flex-1">
              <span className="block font-bold text-mata">Entrar no painel administrativo</span>
              <span className="text-sm text-grafite/75">Atalho da pré-visualização. No site publicado, o painel fica no endereço /admin.</span>
            </span>
            <IconChevronRight className="shrink-0 text-mata" />
          </Link>
        )}
        <section className="relative overflow-hidden rounded-3xl bg-mata p-6 text-areia-50 shadow-card">
          <Logo variant="light" className="h-14" />
          <p className="brush mt-4 text-2xl leading-snug text-sol md:text-3xl">{cfg?.slogan ?? 'Bora descobrir onde essa estrada vai dar.'}</p>
          <p className="mt-2 text-sm text-areia-50/80">{cfg?.descricao}</p>
          <Link to="/sobre" className="btn-action mt-5">Conheça o projeto</Link>
        </section>

        <nav aria-label="Menu" className="overflow-hidden rounded-2xl bg-areia-50 shadow-card">
          <ul className="divide-y divide-areia-300">
            <MenuItem to="/favoritos" icon={IconHeart} label="Meus favoritos" sub="Salvos neste aparelho" />
            <MenuItem to="/rotas" icon={IconRoute} label="Rotas e estradas" />
            <MenuItem to="/sobre" icon={IconInfo} label="Sobre o BoraSamuca" sub="Objetivo do projeto" />
            <MenuItem to="/privacidade" icon={IconShield} label="Política de privacidade" />
            <MenuItem to="/termos" icon={IconEdit} label="Termos de uso" />
          </ul>
        </nav>

        {install.available && (
          <button onClick={install.prompt} className="flex w-full items-center gap-3 rounded-2xl border-2 border-dashed border-mata/40 bg-areia-50 p-4 text-left">
            <IconDownload className="text-mata" />
            <span className="flex-1"><span className="block font-bold text-mata">Adicionar à tela inicial</span><span className="text-sm text-grafite/70">Abra o BoraSamuca como um aplicativo.</span></span>
          </button>
        )}
        {!install.available && install.ios && (
          <p className="rounded-2xl bg-areia-50 p-4 text-sm text-grafite/80 shadow-card"><strong className="text-mata">Instalar no iPhone:</strong> toque em Compartilhar no Safari e escolha “Adicionar à Tela de Início”.</p>
        )}

        <section aria-labelledby="contato" className="rounded-2xl bg-areia-50 p-5 shadow-card">
          <h2 id="contato" className="font-bold text-mata">Contato</h2>
          {contato.email || contato.whatsapp ? (
            <ul className="mt-3 space-y-2 text-sm">
              {contato.email && <li><a href={`mailto:${contato.email}`} className="inline-flex min-h-11 items-center gap-2 font-semibold text-mata hover:underline"><IconMail size={18} />{contato.email}</a></li>}
              {contato.whatsapp && <li><a href={`https://wa.me/${contato.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 font-semibold text-mata hover:underline"><IconPhone size={18} />WhatsApp {contato.whatsapp}</a></li>}
              {contato.cidade && <li className="text-grafite/70">{contato.cidade}</li>}
            </ul>
          ) : <p className="mt-2 text-sm text-grafite/70">Os canais de contato serão publicados em breve.</p>}

          {socials.length > 0 && (
            <>
              <h3 className="mt-5 text-sm font-bold text-mata">Redes sociais</h3>
              <ul className="mt-2 flex flex-wrap gap-2">
                {socials.map(({ key, label, icon: Icon, url }) => (
                  <li key={key}><a href={url} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid h-11 w-11 place-items-center rounded-full bg-mata text-areia-50 hover:bg-mata-700"><Icon size={20} /></a></li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section className="rounded-2xl bg-areia-50 p-5 text-sm text-grafite/75 shadow-card" aria-labelledby="app">
          <h2 id="app" className="font-bold text-mata">Sobre o aplicativo</h2>
          <p className="mt-2">Gratuito, sem cadastro e sem login para consultar. Favoritos e pesquisas recentes ficam salvos apenas neste aparelho. Os conteúdos precisam de conexão com a internet para carregar.</p>
          <p className="mt-2 text-xs">Créditos: {cfg?.creditos}</p>
          <p className="mt-1 text-xs">Versão 1.0</p>
        </section>
      </div>
    </>
  )
}

function MenuItem({ to, icon: Icon, label, sub }: { to: string; icon: React.ComponentType<{ size?: number; className?: string }>; label: string; sub?: string }) {
  return (
    <li>
      <Link to={to} className="flex min-h-14 items-center gap-3 px-4 py-3 hover:bg-mata/5">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-mata/10 text-mata"><Icon size={20} /></span>
        <span className="flex-1"><span className="block font-semibold">{label}</span>{sub && <span className="text-xs text-grafite/60">{sub}</span>}</span>
        <IconChevronRight size={18} className="text-oliva" />
      </Link>
    </li>
  )
}
