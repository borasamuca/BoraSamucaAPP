import { useConfig } from '../hooks/useConfig'

/**
 * Logo BoraSamuca: pin laranja, montanhas, caminho com seta e assinatura em pincel.
 * O desenho vem do arquivo oficial (public/brand). Existem duas versões:
 *  - variant="light": traços brancos, para fundos escuros (verde);
 *  - variant="dark": traços em verde, para fundos claros (areia).
 * Se o administrador enviar o arquivo oficial da logo (Configurações), ele é usado.
 */
export function Logo({ variant = 'dark', className = 'h-10' }: { variant?: 'dark' | 'light'; className?: string }) {
  const { data: cfg } = useConfig()
  if (cfg?.logo) return <img src={cfg.logo} alt="BoraSamuca" className={className + ' w-auto'} />
  const ink = variant === 'dark' ? '#1E3A2E' : '#F6F2E8'
  const art = variant === 'dark' ? '/brand/logo-grafico-escuro.png' : '/brand/logo-grafico-claro.png'
  return (
    <svg viewBox="0 0 300 148" className={className + ' w-auto'} role="img" aria-label="BoraSamuca">
      <image href={art} x="0" y="0" width="300" height="102" />
      <text x="150" y="142" textAnchor="middle" fontFamily="'Kaushan Script', 'Brush Script MT', cursive" fontSize="44" fill={ink}>BoraSamuca</text>
    </svg>
  )
}

/** Marca compacta (ícone). */
export function LogoMark({ className = 'h-9 w-9' }: { className?: string }) {
  return <img src="/icons/icon.svg" alt="" aria-hidden className={className} />
}
