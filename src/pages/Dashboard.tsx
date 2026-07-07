import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { supabase } from '../lib/supabase'
import { isSold, type RangeSession, type Weapon } from '../lib/types'
import { formatDate, formatNum, formatPln } from '../lib/format'
import { WeaponIcon } from '../components/WeaponIcon'

function StatTile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-lg border border-steel-800 bg-steel-850 px-4 py-3">
      <p className="text-xs uppercase tracking-wider text-ink-muted">{label}</p>
      <p className="font-mono text-xl font-semibold text-ink">{value}</p>
      {sub && <p className="text-xs text-ink-faint">{sub}</p>}
    </div>
  )
}

interface ChartTooltipProps {
  active?: boolean
  payload?: { value?: number }[]
  label?: string
}

function ChartTooltip({ active, payload, label }: ChartTooltipProps) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-md border border-steel-700 bg-steel-950 px-3 py-2 text-sm shadow-lg">
      <p className="text-ink-muted">{label}</p>
      <p className="font-mono font-semibold text-ink">{formatNum(payload[0].value ?? 0)} naboi</p>
    </div>
  )
}

export default function Dashboard() {
  const [weapons, setWeapons] = useState<Weapon[]>([])
  const [sessions, setSessions] = useState<RangeSession[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      supabase.from('weapons').select('*'),
      supabase.from('range_sessions').select('*'),
    ]).then(([w, s]) => {
      setWeapons((w.data as Weapon[]) ?? [])
      setSessions((s.data as RangeSession[]) ?? [])
      setLoading(false)
    })
  }, [])

  const stats = useMemo(() => {
    const totalRounds = sessions.reduce((acc, s) => acc + s.rounds_fired, 0)
    const monthKey = new Date().toISOString().slice(0, 7)
    const roundsThisMonth = sessions
      .filter((s) => s.session_date.startsWith(monthKey))
      .reduce((acc, s) => acc + s.rounds_fired, 0)
    const ammoCost = sessions.reduce(
      (acc, s) => acc + (s.price_per_round != null ? s.rounds_fired * s.price_per_round : 0),
      0,
    )
    const ownedWeapons = weapons.filter((w) => !isSold(w))
    const weaponCost = ownedWeapons.reduce((acc, w) => acc + (w.purchase_price ?? 0), 0)

    // Naboje na miesiąc — ostatnie 12 miesięcy
    const months: { key: string; label: string; rounds: number }[] = []
    const now = new Date()
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      months.push({
        key,
        label: d.toLocaleDateString('pl-PL', { month: 'short' }),
        rounds: 0,
      })
    }
    for (const s of sessions) {
      const m = months.find((m) => s.session_date.startsWith(m.key))
      if (m) m.rounds += s.rounds_fired
    }

    // Ostatnio używana broń
    const lastSession = [...sessions].sort((a, b) =>
      b.session_date.localeCompare(a.session_date),
    )[0]
    const lastWeapon = lastSession
      ? weapons.find((w) => w.id === lastSession.weapon_id)
      : undefined

    return {
      totalRounds,
      roundsThisMonth,
      ammoCost,
      weaponCost,
      ownedCount: ownedWeapons.length,
      months,
      lastSession,
      lastWeapon,
    }
  }, [weapons, sessions])

  if (loading) return <p className="py-10 text-center text-ink-muted">Wczytywanie…</p>

  if (weapons.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <WeaponIcon category="other" className="h-10 w-20 text-steel-700" />
        <p className="text-ink-muted">
          Pusto tu. Dodaj pierwszą broń, żeby zacząć prowadzić rejestr.
        </p>
        <Link
          to="/weapons/new"
          className="rounded-md bg-brass px-4 py-2 text-sm font-semibold text-steel-950"
        >
          Dodaj broń
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Licznik główny */}
      <section className="rounded-xl border border-steel-800 bg-steel-850 px-5 py-6 text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-ink-muted">
          Wystrzelane naboje — łącznie
        </p>
        <p className="font-mono text-5xl font-semibold tracking-tight text-brass">
          {formatNum(stats.totalRounds)}
        </p>
        <p className="mt-1 text-xs text-ink-faint">
          w tym miesiącu: <span className="font-mono text-ink-muted">{formatNum(stats.roundsThisMonth)}</span>
        </p>
      </section>

      <section className="grid grid-cols-2 gap-3">
        <StatTile label="Koszt amunicji" value={formatPln(stats.ammoCost)} sub="z wpisów z ceną" />
        <StatTile
          label="Wartość arsenału"
          value={formatPln(stats.weaponCost)}
          sub={`${stats.ownedCount} szt. broni`}
        />
      </section>

      {/* Wykres: pojedyncza seria, tytuł nazywa serię — legenda zbędna */}
      <section className="rounded-xl border border-steel-800 bg-steel-850 p-4">
        <h2 className="display mb-3 text-lg font-semibold text-ink">Naboje miesięcznie</h2>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={stats.months} margin={{ top: 4, right: 4, bottom: 0, left: -18 }}>
            <CartesianGrid vertical={false} stroke="#262a33" />
            <XAxis
              dataKey="label"
              tick={{ fill: '#9aa0ab', fontSize: 11 }}
              axisLine={{ stroke: '#343945' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#9aa0ab', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(201,162,75,0.08)' }} />
            <Bar dataKey="rounds" fill="#b08b38" radius={[4, 4, 0, 0]} maxBarSize={22} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </section>

      {stats.lastWeapon && stats.lastSession && (
        <section className="rounded-xl border border-steel-800 bg-steel-850 p-4">
          <h2 className="display mb-2 text-lg font-semibold text-ink">Ostatnio na strzelnicy</h2>
          <Link
            to={`/weapons/${stats.lastWeapon.id}`}
            className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-steel-800"
          >
            <WeaponIcon category={stats.lastWeapon.category} className="h-6 w-12 text-brass" />
            <div className="flex-1">
              <p className="font-medium text-ink">{stats.lastWeapon.name}</p>
              <p className="text-xs text-ink-muted">
                {formatDate(stats.lastSession.session_date)}
                {stats.lastSession.location ? ` · ${stats.lastSession.location}` : ''}
              </p>
            </div>
            <p className="font-mono text-sm text-ink-muted">
              {formatNum(stats.lastSession.rounds_fired)} szt.
            </p>
          </Link>
        </section>
      )}
    </div>
  )
}
