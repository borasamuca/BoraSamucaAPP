import { useConfig } from '../hooks/useConfig'

/**
 * Logo BoraSamuca: pin amarelo, traço de montanha com seta e assinatura em pincel.
 * Se o administrador enviar o arquivo oficial da logo (Configurações), ele é usado.
 */
export function Logo({ variant = 'dark', className = 'h-10' }: { variant?: 'dark' | 'light'; className?: string }) {
  const { data: cfg } = useConfig()
  if (cfg?.logo) return <img src={cfg.logo} alt="BoraSamuca" className={className + ' w-auto'} />
  const ink = variant === 'dark' ? '#1E3A2E' : '#F6F2E8'
  return (
    <svg viewBox="0 0 300 110" className={className + ' w-auto'} role="img" aria-label="BoraSamuca">
      {/* pin */}
      <path d="M34 8c-9 0-16 7-16 16 0 12 16 27 16 27s16-15 16-27c0-9-7-16-16-16z" fill="#F4B000" />
      <circle cx="34" cy="24" r="6" fill={variant === 'dark' ? '#E8DFC8' : '#1E3A2E'} />
      {/* montanhas + caminho */}
      <path d="M44 50 C 70 40, 80 22, 98 12 L 112 26 L 124 18 L 150 38" fill="none" stroke={ink} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M150 38 C 170 50, 200 44, 222 34" fill="none" stroke={ink} strokeWidth="5" strokeLinecap="round" />
      <path d="m214 26 16 6-12 12z" fill="#F4B000" />
      <text x="8" y="90" fontFamily="'Kaushan Script', 'Brush Script MT', cursive" fontSize="52" fill={ink}>BoraSamuca</text>
      <path d="M40 101 C 110 92, 190 90, 262 95" fill="none" stroke="#F4B000" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

/** Marca compacta (ícone). */
export function LogoMark({ className = 'h-9 w-9' }: { className?: string }) {
  return <img src="/icons/icon.svg" alt="" aria-hidden className={className} />
}
