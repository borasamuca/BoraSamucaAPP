import { useConfig } from '../hooks/useConfig'

/**
 * Logo BoraSamuca: pin laranja, montanhas e caminho com seta (sem o nome escrito).
 * O desenho vem dos arquivos oficiais (public/brand). Existem duas versões:
 *  - variant="light": traços brancos, para fundos escuros (verde);
 *  - variant="dark": traços em verde, para fundos claros (areia).
 * Se o administrador enviar o arquivo oficial da logo (Configurações), ele é usado.
 */
export function Logo({ variant = 'dark', className = 'h-10' }: { variant?: 'dark' | 'light'; className?: string }) {
  const { data: cfg } = useConfig()
  if (cfg?.logo) return <img src={cfg.logo} alt="BoraSamuca" className={className + ' w-auto'} />
  const tone = variant === 'dark' ? 'escuro' : 'claro'
  return (
    <img src={`/brand/logo-grafico-${tone}.png`} alt="BoraSamuca" className={className + ' w-auto'} />
  )
}

/** Marca compacta (ícone). */
export function LogoMark({ className = 'h-9 w-9' }: { className?: string }) {
  return <img src="/icons/icon-192.png" alt="" aria-hidden className={className} />
}
