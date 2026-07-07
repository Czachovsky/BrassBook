import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../auth/AuthContext'
import { Button, ErrorNote, Field, Input } from '../components/ui'
import { Credit } from '../components/Credit'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-steel-800 bg-steel-850 p-4">
      <h2 className="display mb-3 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  )
}

export default function Settings() {
  const { session } = useAuth()
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [password2, setPassword2] = useState('')
  const [passwordMsg, setPasswordMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [passwordBusy, setPasswordBusy] = useState(false)

  const [email, setEmail] = useState('')
  const [emailMsg, setEmailMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [emailBusy, setEmailBusy] = useState(false)

  async function changePassword(e: FormEvent) {
    e.preventDefault()
    setPasswordMsg(null)
    if (password !== password2) {
      setPasswordMsg({ ok: false, text: 'Hasła nie są takie same.' })
      return
    }
    setPasswordBusy(true)
    const { error } = await supabase.auth.updateUser({ password })
    setPasswordBusy(false)
    if (error) {
      setPasswordMsg({ ok: false, text: 'Nie udało się zmienić hasła: ' + error.message })
    } else {
      setPassword('')
      setPassword2('')
      setPasswordMsg({ ok: true, text: 'Hasło zmienione.' })
    }
  }

  async function changeEmail(e: FormEvent) {
    e.preventDefault()
    setEmailMsg(null)
    setEmailBusy(true)
    const { error } = await supabase.auth.updateUser({ email })
    setEmailBusy(false)
    if (error) {
      setEmailMsg({ ok: false, text: 'Nie udało się zmienić e-maila: ' + error.message })
    } else {
      setEmail('')
      setEmailMsg({
        ok: true,
        text: 'Sprawdź skrzynkę — na nowy adres poszedł link potwierdzający zmianę.',
      })
    }
  }

  async function signOut() {
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
    <div className="space-y-4">
      <h1 className="display text-2xl font-bold">Ustawienia</h1>

      <Section title="Konto">
        <p className="text-sm text-ink-muted">
          Zalogowano jako <span className="font-mono text-ink">{session?.user.email}</span>
        </p>
      </Section>

      <Section title="Zmiana hasła">
        <form onSubmit={changePassword} className="space-y-3">
          <Field label="Nowe hasło">
            <Input
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>
          <Field label="Powtórz nowe hasło">
            <Input
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={password2}
              onChange={(e) => setPassword2(e.target.value)}
            />
          </Field>
          {passwordMsg &&
            (passwordMsg.ok ? (
              <p className="text-sm text-brass">{passwordMsg.text}</p>
            ) : (
              <ErrorNote>{passwordMsg.text}</ErrorNote>
            ))}
          <Button type="submit" disabled={passwordBusy}>
            Zmień hasło
          </Button>
        </form>
      </Section>

      <Section title="Zmiana e-maila">
        <form onSubmit={changeEmail} className="space-y-3">
          <Field label="Nowy adres e-mail">
            <Input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          {emailMsg &&
            (emailMsg.ok ? (
              <p className="text-sm text-brass">{emailMsg.text}</p>
            ) : (
              <ErrorNote>{emailMsg.text}</ErrorNote>
            ))}
          <Button type="submit" disabled={emailBusy}>
            Zmień e-mail
          </Button>
        </form>
      </Section>

      <Button variant="danger" onClick={signOut} className="w-full">
        Wyloguj się
      </Button>

      <Credit className="pt-2" />
    </div>
  )
}
