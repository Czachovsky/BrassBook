const pln = new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' })
const num = new Intl.NumberFormat('pl-PL')

export const formatPln = (value: number) => pln.format(value)
export const formatNum = (value: number) => num.format(value)

export const formatDate = (iso: string) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('pl-PL', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

export const todayIso = () => new Date().toISOString().slice(0, 10)

/** Koszt amunicji jednej sesji; null gdy nie podano ceny za nabój. */
export const sessionCost = (rounds: number, pricePerRound: number | null) =>
  pricePerRound == null ? null : rounds * pricePerRound
