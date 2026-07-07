export type WeaponCategory = 'pistol' | 'rifle' | 'shotgun' | 'other'

export const CATEGORY_LABELS: Record<WeaponCategory, string> = {
  pistol: 'Pistolet',
  rifle: 'Karabin',
  shotgun: 'Strzelba',
  other: 'Inna',
}

export type MaintenanceKind = 'cleaning' | 'service' | 'repair'

export const MAINTENANCE_LABELS: Record<MaintenanceKind, string> = {
  cleaning: 'Czyszczenie',
  service: 'Przegląd',
  repair: 'Naprawa',
}

export interface Weapon {
  id: string
  name: string
  category: WeaponCategory
  caliber: string
  purchase_date: string | null
  purchase_price: number | null
  sale_date: string | null
  sale_price: number | null
  notes: string | null
  created_at: string
}

/** Broń uznajemy za sprzedaną, gdy ma ustawioną datę sprzedaży. */
export const isSold = (w: Pick<Weapon, 'sale_date'>) => w.sale_date != null

export interface RangeSession {
  id: string
  weapon_id: string
  session_date: string
  rounds_fired: number
  price_per_round: number | null
  location: string | null
  notes: string | null
  created_at: string
}

export interface MaintenanceLog {
  id: string
  weapon_id: string
  log_date: string
  kind: MaintenanceKind
  notes: string | null
  created_at: string
}
