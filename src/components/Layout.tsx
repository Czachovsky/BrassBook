import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

function Tab({ to, label, icon }: { to: string; label: string; icon: string }) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) =>
        `flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${
          isActive ? 'text-brass' : 'text-ink-muted hover:text-ink'
        }`
      }
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={icon} />
      </svg>
      {label}
    </NavLink>
  )
}

export default function Layout() {
  const navigate = useNavigate()

  async function signOut() {
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col">
      <header className="flex items-center justify-between px-4 pt-4 pb-2">
        <NavLink to="/" className="display text-2xl font-bold text-ink">
          Brass<span className="text-brass">Book</span>
        </NavLink>
        <button
          onClick={signOut}
          className="text-xs text-ink-faint hover:text-ink-muted"
        >
          Wyloguj
        </button>
      </header>

      <main className="flex-1 px-4 pb-28">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 border-t border-steel-800 bg-steel-950/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto flex w-full max-w-3xl items-center">
          <Tab to="/" label="Pulpit" icon="M3 12l9-8 9 8M5 10v10h5v-6h4v6h5V10" />
          <NavLink
            to="/log"
            className="mx-2 -mt-5 flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brass text-steel-950 shadow-lg shadow-black/40"
            aria-label="Zapisz strzelanie"
          >
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </NavLink>
          <Tab to="/weapons" label="Broń" icon="M3 9h13l1-2h4v4h-2l-3 6h-4l1-4H8l-1 4H4l2-6H3z" />
        </div>
      </nav>
    </div>
  )
}
