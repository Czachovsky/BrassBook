import type { WeaponCategory } from '../lib/types'

/**
 * Sylwetki broni rysowane w siatce 48x24, kreską bez wypełnienia —
 * zamiast zdjęć identyfikują kategorię na listach i w nagłówkach.
 */
const PATHS: Record<WeaponCategory, string> = {
  // pistolet: zamek + chwyt pod kątem
  pistol:
    'M4 8 L36 8 L36 12 L14 12 L12 20 L5 20 L7 12 L4 12 Z M36 8 L40 8 L40 10 L36 10 Z',
  // karabin: lufa, komora, magazynek, kolba
  rifle:
    'M2 11 L20 11 L20 9 L26 9 L26 11 L34 11 L40 8 L46 8 L46 12 L40 13 L36 16 L30 16 L30 13 L26 13 L25 17 L21 17 L22 13 L2 13 Z',
  // strzelba: dwie lufy, baskila, kolba z chwytem
  shotgun:
    'M2 10 L28 10 L28 9 L30 9 L30 10 L36 10 L42 8 L46 9 L46 13 L40 15 L34 13 L30 13 L28 14 L2 12 Z',
  // inna: tarcza strzelnicza
  other:
    'M24 4 A8 8 0 1 0 24 20 A8 8 0 1 0 24 4 Z M24 8 A4 4 0 1 0 24 16 A4 4 0 1 0 24 8 Z',
}

export function WeaponIcon({
  category,
  className = 'w-12 h-6',
}: {
  category: WeaponCategory
  className?: string
}) {
  return (
    <svg viewBox="0 0 48 24" className={className} aria-hidden="true">
      <path d={PATHS[category]} fill="currentColor" fillRule="evenodd" />
    </svg>
  )
}
