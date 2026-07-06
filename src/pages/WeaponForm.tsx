import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { CATEGORY_LABELS, type Weapon, type WeaponCategory } from '../lib/types'
import { Button, ErrorNote, Field, Input, Select, Textarea } from '../components/ui'

export default function WeaponForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const editing = Boolean(id)

  const [name, setName] = useState('')
  const [category, setCategory] = useState<WeaponCategory>('pistol')
  const [caliber, setCaliber] = useState('')
  const [purchaseDate, setPurchaseDate] = useState('')
  const [purchasePrice, setPurchasePrice] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!id) return
    supabase
      .from('weapons')
      .select('*')
      .eq('id', id)
      .single()
      .then(({ data }) => {
        const w = data as Weapon | null
        if (!w) return
        setName(w.name)
        setCategory(w.category)
        setCaliber(w.caliber)
        setPurchaseDate(w.purchase_date ?? '')
        setPurchasePrice(w.purchase_price != null ? String(w.purchase_price) : '')
        setNotes(w.notes ?? '')
      })
  }, [id])

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    const row = {
      name: name.trim(),
      category,
      caliber: caliber.trim(),
      purchase_date: purchaseDate || null,
      purchase_price: purchasePrice ? Number(purchasePrice) : null,
      notes: notes.trim() || null,
    }
    const result = editing
      ? await supabase.from('weapons').update(row).eq('id', id!).select().single()
      : await supabase.from('weapons').insert(row).select().single()

    if (result.error) {
      setError('Nie udało się zapisać: ' + result.error.message)
      setBusy(false)
    } else {
      navigate(`/weapons/${(result.data as Weapon).id}`)
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="display text-2xl font-bold">{editing ? 'Edytuj broń' : 'Dodaj broń'}</h1>

      <form onSubmit={submit} className="space-y-4">
        <Field label="Nazwa / model">
          <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="np. Glock 17 gen5" />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Kategoria">
            <Select value={category} onChange={(e) => setCategory(e.target.value as WeaponCategory)}>
              {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Kaliber">
            <Input required value={caliber} onChange={(e) => setCaliber(e.target.value)} placeholder="np. 9×19" />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Data zakupu">
            <Input type="date" value={purchaseDate} onChange={(e) => setPurchaseDate(e.target.value)} />
          </Field>
          <Field label="Cena zakupu (zł)">
            <Input
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={purchasePrice}
              onChange={(e) => setPurchasePrice(e.target.value)}
            />
          </Field>
        </div>

        <Field label="Notatki">
          <Textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="numer seryjny, sklep, stan…"
          />
        </Field>

        {error && <ErrorNote>{error}</ErrorNote>}

        <div className="flex gap-3">
          <Button type="submit" disabled={busy} className="flex-1">
            {editing ? 'Zapisz zmiany' : 'Dodaj do rejestru'}
          </Button>
          <Button type="button" variant="ghost" onClick={() => navigate(-1)}>
            Anuluj
          </Button>
        </div>
      </form>
    </div>
  )
}
