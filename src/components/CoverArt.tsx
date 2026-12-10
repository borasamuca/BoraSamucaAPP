/**
 * Capa ilustrada usada enquanto um conteúdo não tem fotografia cadastrada.
 * Mantém a identidade (montanhas, estrada, trilha pontilhada) sem usar
 * fotos genéricas que poderiam ser confundidas com o local real.
 */
import { CategoryIcon } from './CategoryIcon'

const palettes = [
  ['#1E3A2E', '#2A4D3D', '#687F68', '#F4B000'],
  ['#142820', '#1E3A2E', '#4E6650', '#F4B000'],
  ['#2A4D3D', '#3B5E4B', '#7E957E', '#F4B000'],
]

function hash(s: string) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

export function CoverArt({ seed, icon = 'montanha', label, className = '' }: { seed: string; icon?: string; label?: string; className?: string }) {
  const h = hash(seed)
  const [c1, c2, c3, sun] = palettes[h % palettes.length]
  const sx = 60 + (h % 220)
  const peak = 70 + (h % 40)
  const water = icon === 'cachoeira' || icon === 'praia'
  return (
    <div className={'relative h-full w-full overflow-hidden ' + className} role="img" aria-label={label ? `Ilustração: ${label}` : 'Ilustração'}>
      <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id={`sky${h}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={c1} />
            <stop offset="1" stopColor={c2} />
          </linearGradient>
        </defs>
        <rect width="400" height="250" fill={`url(#sky${h})`} />
        <circle cx={sx} cy="78" r="26" fill={sun} opacity=".9" />
        <path d={`M0 170 L90 ${peak} L150 140 L230 ${peak - 20} L320 150 L400 110 V250 H0z`} fill={c3} opacity=".55" />
        <path d="M0 200 L70 150 L130 185 L210 130 L290 190 L360 160 L400 180 V250 H0z" fill={c1} opacity=".9" />
        {water ? (
          <path d="M0 225 q25-10 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0V250H0z" fill="#E8DFC8" opacity=".25" />
        ) : (
          <path d="M170 250 C 190 220, 230 215, 215 195 S 240 170, 250 160" stroke="#E8DFC8" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" fill="none" opacity=".7" />
        )}
      </svg>
      <div className="absolute bottom-3 right-3 rounded-full bg-areia/15 p-2 text-areia/80 backdrop-blur-sm">
        <CategoryIcon name={icon} size={22} />
      </div>
    </div>
  )
}
