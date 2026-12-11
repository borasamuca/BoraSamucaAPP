import { useConfig } from '../hooks/useConfig'

/**
 * Logo BoraSamuca: pin laranja, montanhas, caminho com seta e o nome "Bora Samuca".
 * O desenho e o nome vêm dos arquivos oficiais (public/brand). Existem duas versões:
 *  - variant="light": traços brancos, para fundos escuros (verde);
 *  - variant="dark": traços em verde, para fundos claros (areia).
 * Se o administrador enviar o arquivo oficial da logo (Configurações), ele é usado.
 */
export function Logo({ variant = 'dark', className = 'h-10' }: { variant?: 'dark' | 'light'; className?: string }) {
  const { data: cfg } = useConfig()
  if (cfg?.logo) return <img src={cfg.logo} alt="BoraSamuca" className={className + ' w-auto'} />
  const tone = variant === 'dark' ? 'escuro' : 'claro'
  return (
    <svg viewBox="0 0 300 158" className={className + ' w-auto'} role="img" aria-label="BoraSamuca">
      <image href={`/brand/logo-grafico-${tone}.png`} x="0" y="0" width="300" height="102" />
      <image href={`/brand/nome-${tone}.png`} x="15" y="96" width="270" height="61" />
    </svg>
  )
}

/** Marca compacta (ícone). */
export function LogoMark({ className = 'h-9 w-9' }: { className?: string }) {
  return <img src="/icons/icon-192.png" alt="" aria-hidden className={className} />
}
