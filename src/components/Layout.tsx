import { NavLink, Outlet } from 'react-router-dom'
import type { ReactNode } from 'react'
import { WeaponIcon } from './WeaponIcon'

function Tab({ to, label, icon }: { to: string; label: string; icon: ReactNode }) {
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
      <span className="flex h-6 items-center">{icon}</span>
      {label}
    </NavLink>
  )
}

const homeIcon = (
  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 12l9-8 9 8M5 10v10h5v-6h4v6h5V10" />
  </svg>
)

export default function Layout() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col">
      <header className="flex items-center justify-between px-4 pt-4 pb-2">
        <NavLink to="/" className="display text-2xl font-bold text-ink">
          Brass<span className="text-brass">Book</span>
        </NavLink>
        <NavLink
          to="/settings"
          aria-label="Ustawienia"
          className={({ isActive }) =>
            isActive ? 'text-brass' : 'text-ink-muted hover:text-ink'
          }
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
        </NavLink>
      </header>

      <main className="flex-1 px-4 pb-28">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 border-t border-steel-800 bg-steel-950/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto flex w-full max-w-3xl items-center">
          <Tab to="/" label="Pulpit" icon={homeIcon} />
          <NavLink
            to="/log"
            className="mx-2 -mt-5 flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brass text-steel-950 shadow-lg shadow-black/40"
            aria-label="Zapisz strzelanie"
          >
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </NavLink>
          <Tab to="/weapons" label="Broń" icon={<WeaponIcon category="pistol" className="h-5 w-8" />} />
        </div>
      </nav>
    </div>
  )
}
