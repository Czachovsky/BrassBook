import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { CATEGORY_LABELS, isSold, type Weapon } from '../lib/types'
import { formatNum } from '../lib/format'
import { WeaponIcon } from '../components/WeaponIcon'

type WeaponWithRounds = Weapon & { range_sessions: { rounds_fired: number }[] }

export default function Weapons() {
  const [weapons, setWeapons] = useState<WeaponWithRounds[] | null>(null)

  useEffect(() => {
    supabase
      .from('weapons')
      .select('*, range_sessions(rounds_fired)')
      .order('created_at', { ascending: true })
      .then(({ data }) => setWeapons((data as WeaponWithRounds[]) ?? []))
  }, [])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="display text-2xl font-bold">Broń</h1>
        <Link
          to="/weapons/new"
          className="rounded-md bg-brass px-3 py-1.5 text-sm font-semibold text-steel-950"
        >
          Dodaj broń
        </Link>
      </div>

      {weapons === null ? (
        <p className="py-10 text-center text-ink-muted">Wczytywanie…</p>
      ) : weapons.length === 0 ? (
        <p className="py-10 text-center text-ink-muted">
          Brak broni w rejestrze — dodaj pierwszą.
        </p>
      ) : (
        <ul className="space-y-2">
          {weapons.map((w) => {
            const rounds = w.range_sessions.reduce((acc, s) => acc + s.rounds_fired, 0)
            return (
              <li key={w.id}>
                <Link
                  to={`/weapons/${w.id}`}
                  className={`flex items-center gap-4 rounded-xl border border-steel-800 bg-steel-850 px-4 py-3 hover:border-steel-700 ${
                    isSold(w) ? 'opacity-60' : ''
                  }`}
                >
                  <WeaponIcon category={w.category} className="h-7 w-14 shrink-0 text-brass" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-medium text-ink">{w.name}</p>
                      {isSold(w) && (
                        <span className="shrink-0 rounded-full border border-steel-700 bg-steel-800 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                          Sprzedana
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-ink-muted">
                      {CATEGORY_LABELS[w.category]} · <span className="font-mono">{w.caliber}</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-lg font-semibold text-ink">{formatNum(rounds)}</p>
                    <p className="text-[11px] text-ink-faint">naboi</p>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
