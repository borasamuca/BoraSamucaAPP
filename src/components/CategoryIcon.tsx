/** Ícones ilustrados de categorias (traço), selecionáveis no painel admin. */
const paths: Record<string, React.ReactNode> = {
  cachoeira: <><path d="M4 5h16M6 5v3M18 5v3" /><path d="M8 8v9M11 8v11M14 8v9M17 8v7" /><path d="M3 20c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0" /></>,
  praia: <><circle cx="17" cy="6" r="2.5" /><path d="M2 17c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.5 5-.5" /><path d="M2 21c2.5-2 5-2 7.5 0s5 2 7.5 0" /><path d="M7 15 10 6M10 6c-3 0-5 1.5-6 3.5M10 6c2.5.5 4 2 4.5 4" /></>,
  montanha: <><path d="m2 20 7-12 4 6 2.5-3.5L22 20z" /><path d="m7.5 10.5 1.5 1 1.5-1" /></>,
  mirante: <><rect x="3" y="7" width="18" height="12" rx="2" /><circle cx="12" cy="13" r="3.5" /><path d="M8 7l1.5-3h5L16 7" /></>,
  estrada: <><path d="M8 3 4 21M16 3l4 18" /><path d="M12 4v3M12 10.5v3M12 17v3" /></>,
  parque: <><path d="m7 3-4 7h2.5L3 15h8l-2.5-5H11z" /><path d="M7 15v6" /><path d="m17 7-3.5 6h2L13 18h8l-2.5-5h2z" /><path d="M17 18v3" /></>,
  cidade: <><path d="M3 21V10l5-3v14M8 21V5l6-2v18M14 21V9l7 3v9" /><path d="M2 21h20" /></>,
  gastronomia: <><path d="M3 13h18a9 9 0 0 1-18 0z" /><path d="M8 9c0-2 1.5-2 1.5-4M12 9c0-2 1.5-2 1.5-4M16 9c0-2 1.5-2 1.5-4" /></>,
  aventura: <><path d="M12 3 3 21h18z" /><path d="M12 3v6M12 5h5l-1.5 1.5L17 8h-5" /></>,
  moto: <><circle cx="5.5" cy="16.5" r="3.5" /><circle cx="18.5" cy="16.5" r="3.5" /><path d="M5.5 16.5 9 10h5l2.5 6.5M14 10l1-3h3M9 10l-1.5-2H5" /></>,
  mapa: <><path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2z" /><path d="M9 4v14M15 6v14" /></>,
  escudo: <><path d="M12 3 5 6v5c0 5 3 8.5 7 10 4-1.5 7-5 7-10V6z" /><path d="m9 12 2 2 4-4" /></>,
  capacete: <><path d="M3 15a9 9 0 0 1 18 0v2H3z" /><path d="M12 15h9M12 6v9" /></>,
  ferramenta: <path d="M14.5 6.5a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3l7.5-7.5a4 4 0 0 0-5-5l2.5 2.5-.5 2.5-2.5.5z" />,
  moeda: <><circle cx="12" cy="12" r="9" /><path d="M15 9a3 3 0 0 0-3-1.5c-1.7 0-3 .9-3 2.2 0 3.3 6 1.8 6 5 0 1.3-1.3 2.3-3 2.3a3.3 3.3 0 0 1-3-1.6M12 6v1.5M12 16.5V18" /></>,
  chuva: <><path d="M7 15a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 7.5a3.8 3.8 0 0 1 0 7.5z" /><path d="m8 18-1 3M12 18l-1 3M16 18l-1 3" /></>,
  mochila: <><rect x="5" y="7" width="14" height="14" rx="3" /><path d="M9 7V5a3 3 0 0 1 6 0v2M8 14h8v4H8z" /></>,
  pin: <><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  placa: <><path d="M12 3v18M5 6h11l3 2.5L16 11H5z" /></>,
}

export const CATEGORY_ICON_KEYS = Object.keys(paths)

export function CategoryIcon({ name, size = 28, className }: { name: string; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      {paths[name] ?? paths.pin}
    </svg>
  )
}
