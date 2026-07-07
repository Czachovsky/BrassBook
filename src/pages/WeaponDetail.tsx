import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import {
  CATEGORY_LABELS,
  MAINTENANCE_LABELS,
  isSold,
  type MaintenanceKind,
  type MaintenanceLog,
  type RangeSession,
  type Weapon,
} from '../lib/types'
import { formatDate, formatNum, formatPln, sessionCost, todayIso } from '../lib/format'
import { WeaponIcon } from '../components/WeaponIcon'
import { Button, ErrorNote, Field, Input, Select, Textarea } from '../components/ui'

function Stat({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <div className="rounded-lg border border-steel-800 bg-steel-850 px-3 py-2 text-center">
      <p className={`font-mono text-lg font-semibold ${warn ? 'text-danger' : 'text-ink'}`}>{value}</p>
      <p className="text-[11px] uppercase tracking-wider text-ink-muted">{label}</p>
    </div>
  )
}

export default function WeaponDetail() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [weapon, setWeapon] = useState<Weapon | null>(null)
  const [sessions, setSessions] = useState<RangeSession[]>([])
  const [logs, setLogs] = useState<MaintenanceLog[]>([])
  const [loading, setLoading] = useState(true)

  const [showMaintenance, setShowMaintenance] = useState(false)
  const [maintKind, setMaintKind] = useState<MaintenanceKind>('cleaning')
  const [maintDate, setMaintDate] = useState(todayIso())
  const [maintNotes, setMaintNotes] = useState('')

  const [showSale, setShowSale] = useState(false)
  const [saleDate, setSaleDate] = useState(todayIso())
  const [salePrice, setSalePrice] = useState('')
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    const [w, s, m] = await Promise.all([
      supabase.from('weapons').select('*').eq('id', id!).single(),
      supabase
        .from('range_sessions')
        .select('*')
        .eq('weapon_id', id!)
        .order('session_date', { ascending: false }),
      supabase
        .from('maintenance_logs')
        .select('*')
        .eq('weapon_id', id!)
        .order('log_date', { ascending: false }),
    ])
    setWeapon(w.data as Weapon | null)
    setSessions((s.data as RangeSession[]) ?? [])
    setLogs((m.data as MaintenanceLog[]) ?? [])
    setLoading(false)
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  const stats = useMemo(() => {
    const totalRounds = sessions.reduce((acc, s) => acc + s.rounds_fired, 0)
    const ammoCost = sessions.reduce(
      (acc, s) => acc + (sessionCost(s.rounds_fired, s.price_per_round) ?? 0),
      0,
    )
    const lastCleaning = logs.find((l) => l.kind === 'cleaning')
    const sinceCleaning = lastCleaning
      ? sessions
          .filter((s) => s.session_date >= lastCleaning.log_date)
          .reduce((acc, s) => acc + s.rounds_fired, 0)
      : totalRounds
    return { totalRounds, ammoCost, sinceCleaning, lastCleaning }
  }, [sessions, logs])

  async function addMaintenance(e: FormEvent) {
    e.preventDefault()
    setError(null)
    const { error } = await supabase.from('maintenance_logs').insert({
      weapon_id: id,
      kind: maintKind,
      log_date: maintDate,
      notes: maintNotes.trim() || null,
    })
    if (error) {
      setError('Nie udało się zapisać: ' + error.message)
    } else {
      setShowMaintenance(false)
      setMaintNotes('')
      load()
    }
  }

  async function sellWeapon(e: FormEvent) {
    e.preventDefault()
    setError(null)
    const { error } = await supabase
      .from('weapons')
      .update({ sale_date: saleDate, sale_price: salePrice ? Number(salePrice) : null })
      .eq('id', id!)
    if (error) {
      setError('Nie udało się zapisać sprzedaży: ' + error.message)
    } else {
      setShowSale(false)
      load()
    }
  }

  async function unsellWeapon() {
    if (!confirm('Cofnąć sprzedaż i przywrócić broń do arsenału?')) return
    const { error } = await supabase
      .from('weapons')
      .update({ sale_date: null, sale_price: null })
      .eq('id', id!)
    if (error) setError('Nie udało się cofnąć sprzedaży: ' + error.message)
    else load()
  }

  async function deleteWeapon() {
    if (!weapon) return
    if (!confirm(`Usunąć „${weapon.name}" razem ze wszystkimi wpisami strzelań i konserwacji?`)) return
    const { error } = await supabase.from('weapons').delete().eq('id', weapon.id)
    if (error) setError('Nie udało się usunąć: ' + error.message)
    else navigate('/weapons')
  }

  async function deleteSession(s: RangeSession) {
    if (!confirm(`Usunąć wpis z ${formatDate(s.session_date)} (${s.rounds_fired} naboi)?`)) return
    await supabase.from('range_sessions').delete().eq('id', s.id)
    load()
  }

  async function deleteLog(l: MaintenanceLog) {
    if (!confirm(`Usunąć wpis „${MAINTENANCE_LABELS[l.kind]}" z ${formatDate(l.log_date)}?`)) return
    await supabase.from('maintenance_logs').delete().eq('id', l.id)
    load()
  }

  if (loading) return <p className="py-10 text-center text-ink-muted">Wczytywanie…</p>
  if (!weapon) {
    return <p className="py-10 text-center text-ink-muted">Nie znaleziono takiej broni.</p>
  }

  return (
    <div className="space-y-5">
      <header className="flex items-center gap-4">
        <WeaponIcon category={weapon.category} className="h-9 w-[72px] shrink-0 text-brass" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h1 className="display truncate text-2xl font-bold">{weapon.name}</h1>
            {isSold(weapon) && (
              <span className="shrink-0 rounded-full border border-steel-700 bg-steel-800 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Sprzedana
              </span>
            )}
          </div>
          <p className="text-sm text-ink-muted">
            {CATEGORY_LABELS[weapon.category]} · <span className="font-mono">{weapon.caliber}</span>
          </p>
        </div>
      </header>

      {(weapon.purchase_date || weapon.purchase_price != null) && (
        <p className="text-sm text-ink-muted">
          Zakup:{' '}
          {weapon.purchase_date ? formatDate(weapon.purchase_date) : 'data nieznana'}
          {weapon.purchase_price != null && (
            <> · <span className="font-mono">{formatPln(weapon.purchase_price)}</span></>
          )}
        </p>
      )}
      {isSold(weapon) && (
        <p className="text-sm text-ink-muted">
          Sprzedano: {weapon.sale_date ? formatDate(weapon.sale_date) : 'data nieznana'}
          {weapon.sale_price != null && (
            <> · <span className="font-mono">{formatPln(weapon.sale_price)}</span></>
          )}
        </p>
      )}
      {weapon.notes && <p className="text-sm whitespace-pre-wrap text-ink-muted">{weapon.notes}</p>}

      <section className="grid grid-cols-3 gap-2">
        <Stat label="Naboi łącznie" value={formatNum(stats.totalRounds)} />
        <Stat label="Koszt amunicji" value={formatPln(stats.ammoCost)} />
        <Stat
          label="Od czyszczenia"
          value={formatNum(stats.sinceCleaning)}
          warn={stats.sinceCleaning >= 500}
        />
      </section>

      <div className="flex flex-wrap gap-2">
        <Link
          to={`/log?weapon=${weapon.id}`}
          className="rounded-md bg-brass px-4 py-2 text-sm font-semibold text-steel-950"
        >
          Zapisz strzelanie
        </Link>
        <Button variant="ghost" onClick={() => setShowMaintenance((v) => !v)}>
          Dodaj konserwację
        </Button>
        {isSold(weapon) ? (
          <Button variant="ghost" onClick={unsellWeapon}>
            Cofnij sprzedaż
          </Button>
        ) : (
          <Button variant="ghost" onClick={() => setShowSale((v) => !v)}>
            Sprzedaj
          </Button>
        )}
        <Link
          to={`/weapons/${weapon.id}/edit`}
          className="rounded-md border border-steel-700 px-4 py-2 text-sm text-ink-muted hover:text-ink"
        >
          Edytuj
        </Link>
        <Button variant="danger" onClick={deleteWeapon}>
          Usuń
        </Button>
      </div>

      {error && <ErrorNote>{error}</ErrorNote>}

      {showMaintenance && (
        <form
          onSubmit={addMaintenance}
          className="space-y-3 rounded-xl border border-steel-800 bg-steel-850 p-4"
        >
          <div className="grid grid-cols-2 gap-3">
            <Field label="Rodzaj">
              <Select value={maintKind} onChange={(e) => setMaintKind(e.target.value as MaintenanceKind)}>
                {Object.entries(MAINTENANCE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Data">
              <Input type="date" required value={maintDate} onChange={(e) => setMaintDate(e.target.value)} />
            </Field>
          </div>
          <Field label="Notatki">
            <Textarea
              rows={2}
              value={maintNotes}
              onChange={(e) => setMaintNotes(e.target.value)}
              placeholder="np. wymiana sprężyny powrotnej"
            />
          </Field>
          <Button type="submit">Zapisz konserwację</Button>
        </form>
      )}

      {showSale && !isSold(weapon) && (
        <form
          onSubmit={sellWeapon}
          className="space-y-3 rounded-xl border border-steel-800 bg-steel-850 p-4"
        >
          <div className="grid grid-cols-2 gap-3">
            <Field label="Data sprzedaży">
              <Input type="date" required value={saleDate} onChange={(e) => setSaleDate(e.target.value)} />
            </Field>
            <Field label="Cena sprzedaży (zł)">
              <Input
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                value={salePrice}
                onChange={(e) => setSalePrice(e.target.value)}
                placeholder="opcjonalnie"
              />
            </Field>
          </div>
          <Button type="submit">Oznacz jako sprzedaną</Button>
        </form>
      )}

      <section>
        <h2 className="display mb-2 text-lg font-semibold">Strzelania</h2>
        {sessions.length === 0 ? (
          <p className="text-sm text-ink-faint">Jeszcze żadnego wpisu.</p>
        ) : (
          <ul className="space-y-2">
            {sessions.map((s) => {
              const cost = sessionCost(s.rounds_fired, s.price_per_round)
              return (
                <li
                  key={s.id}
                  className="flex items-center gap-3 rounded-lg border border-steel-800 bg-steel-850 px-3 py-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-ink">
                      {formatDate(s.session_date)}
                      {s.location && <span className="text-ink-muted"> · {s.location}</span>}
                    </p>
                    {s.notes && <p className="text-xs text-ink-faint">{s.notes}</p>}
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-sm font-semibold text-brass">
                      {formatNum(s.rounds_fired)} szt.
                    </p>
                    {cost != null && (
                      <p className="font-mono text-xs text-ink-faint">{formatPln(cost)}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Link
                      to={`/log/${s.id}/edit`}
                      className="p-1 text-xs text-ink-faint hover:text-ink"
                      aria-label="Edytuj wpis"
                    >
                      Edytuj
                    </Link>
                    <button
                      onClick={() => deleteSession(s)}
                      className="p-1 text-xs text-ink-faint hover:text-danger"
                      aria-label="Usuń wpis"
                    >
                      ×
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section>
        <h2 className="display mb-2 text-lg font-semibold">Konserwacja</h2>
        {logs.length === 0 ? (
          <p className="text-sm text-ink-faint">
            Brak wpisów — licznik „od czyszczenia" zlicza od pierwszego strzelania.
          </p>
        ) : (
          <ul className="space-y-2">
            {logs.map((l) => (
              <li
                key={l.id}
                className="flex items-start gap-3 rounded-lg border border-steel-800 bg-steel-850 px-3 py-2"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-ink">
                    {MAINTENANCE_LABELS[l.kind]}
                    <span className="text-ink-muted"> · {formatDate(l.log_date)}</span>
                  </p>
                  {l.notes && <p className="text-xs text-ink-faint">{l.notes}</p>}
                </div>
                <button
                  onClick={() => deleteLog(l)}
                  className="p-1 text-ink-faint hover:text-danger"
                  aria-label="Usuń wpis"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
