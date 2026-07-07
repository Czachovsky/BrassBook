import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import type { RangeSession, Weapon } from '../lib/types'
import { todayIso } from '../lib/format'
import { Button, ErrorNote, Field, Input, Select, Textarea } from '../components/ui'

export default function LogSession() {
  const { id } = useParams()
  const editing = Boolean(id)
  const [params] = useSearchParams()
  const navigate = useNavigate()

  const [weapons, setWeapons] = useState<Weapon[]>([])
  const [weaponId, setWeaponId] = useState(params.get('weapon') ?? '')
  const [date, setDate] = useState(todayIso())
  const [rounds, setRounds] = useState('')
  const [pricePerRound, setPricePerRound] = useState('')
  const [location, setLocation] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    supabase
      .from('weapons')
      .select('*')
      .order('name')
      .then(({ data }) => {
        const list = (data as Weapon[]) ?? []
        setWeapons(list)
        // przy dodawaniu: domyślnie pierwsza broń; przy edycji broń ustawia efekt niżej
        if (!editing) setWeaponId((current) => current || (list[0]?.id ?? ''))
      })
  }, [editing])

  useEffect(() => {
    if (!id) return
    supabase
      .from('range_sessions')
      .select('*')
      .eq('id', id)
      .single()
      .then(({ data }) => {
        const s = data as RangeSession | null
        if (!s) return
        setWeaponId(s.weapon_id)
        setDate(s.session_date)
        setRounds(String(s.rounds_fired))
        setPricePerRound(s.price_per_round != null ? String(s.price_per_round) : '')
        setLocation(s.location ?? '')
        setNotes(s.notes ?? '')
      })
  }, [id])

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    const row = {
      weapon_id: weaponId,
      session_date: date,
      rounds_fired: Number(rounds),
      price_per_round: pricePerRound ? Number(pricePerRound) : null,
      location: location.trim() || null,
      notes: notes.trim() || null,
    }
    const { error } = editing
      ? await supabase.from('range_sessions').update(row).eq('id', id!)
      : await supabase.from('range_sessions').insert(row)
    if (error) {
      setError('Nie udało się zapisać: ' + error.message)
      setBusy(false)
    } else {
      navigate(`/weapons/${weaponId}`)
    }
  }

  if (weapons.length === 0) {
    return (
      <p className="py-10 text-center text-ink-muted">
        Najpierw dodaj broń do rejestru — wpis strzelania musi być z nią powiązany.
      </p>
    )
  }

  return (
    <div className="space-y-4">
      <h1 className="display text-2xl font-bold">{editing ? 'Edytuj strzelanie' : 'Zapisz strzelanie'}</h1>

      <form onSubmit={submit} className="space-y-4">
        <Field label="Broń">
          <Select required value={weaponId} onChange={(e) => setWeaponId(e.target.value)}>
            {weapons.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name} ({w.caliber})
              </option>
            ))}
          </Select>
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Data">
            <Input type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
          <Field label="Ilość naboi">
            <Input
              type="number"
              required
              min="1"
              inputMode="numeric"
              value={rounds}
              onChange={(e) => setRounds(e.target.value)}
              placeholder="np. 50"
            />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Cena za nabój (zł)">
            <Input
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={pricePerRound}
              onChange={(e) => setPricePerRound(e.target.value)}
              placeholder="opcjonalnie"
            />
          </Field>
          <Field label="Strzelnica">
            <Input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="opcjonalnie"
            />
          </Field>
        </div>

        <Field label="Notatki">
          <Textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="co ćwiczone, warunki…"
          />
        </Field>

        {error && <ErrorNote>{error}</ErrorNote>}

        <div className="flex gap-3">
          <Button type="submit" disabled={busy} className="flex-1">
            {editing ? 'Zapisz zmiany' : 'Zapisz wpis'}
          </Button>
          <Button type="button" variant="ghost" onClick={() => navigate(-1)}>
            Anuluj
          </Button>
        </div>
      </form>
    </div>
  )
}
