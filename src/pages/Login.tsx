import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Button, ErrorNote, Field, Input } from '../components/ui'
import { Credit } from '../components/Credit'

export default function Login() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setInfo(null)
    setBusy(true)
    if (mode === 'signin') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setError('Nie udało się zalogować: ' + error.message)
      else navigate('/')
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password })
      if (error) setError('Nie udało się założyć konta: ' + error.message)
      else if (data.session) navigate('/')
      else setInfo('Konto założone. Sprawdź skrzynkę i potwierdź adres e-mail, potem zaloguj się.')
    }
    setBusy(false)
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center px-6">
      <img src="/icon.svg" alt="" className="mx-auto mb-4 h-20 w-20 rounded-2xl" />
      <h1 className="display mb-1 text-center text-4xl font-bold">
        Brass<span className="text-brass">Book</span>
      </h1>
      <p className="mb-8 text-center text-sm text-ink-muted">
        Prywatny rejestr broni i amunicji
      </p>

      <form onSubmit={submit} className="space-y-4">
        <Field label="E-mail">
          <Input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Field label="Hasło">
          <Input
            type="password"
            required
            minLength={6}
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>

        {error && <ErrorNote>{error}</ErrorNote>}
        {info && <p className="text-sm text-brass">{info}</p>}

        <Button type="submit" disabled={busy} className="w-full">
          {mode === 'signin' ? 'Zaloguj się' : 'Załóż konto'}
        </Button>
      </form>

      <button
        onClick={() => {
          setMode(mode === 'signin' ? 'signup' : 'signin')
          setError(null)
          setInfo(null)
        }}
        className="mt-4 text-center text-sm text-ink-muted hover:text-ink"
      >
        {mode === 'signin' ? 'Nie masz konta? Załóż je' : 'Masz już konto? Zaloguj się'}
      </button>

      <Credit className="mt-10" />
    </div>
  )
}
