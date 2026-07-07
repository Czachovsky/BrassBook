import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth/AuthContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Weapons from './pages/Weapons'
import WeaponDetail from './pages/WeaponDetail'
import WeaponForm from './pages/WeaponForm'
import LogSession from './pages/LogSession'
import Settings from './pages/Settings'

export default function App() {
  const { session, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-ink-muted">
        Wczytywanie…
      </div>
    )
  }

  if (!session) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/weapons" element={<Weapons />} />
        <Route path="/weapons/new" element={<WeaponForm />} />
        <Route path="/weapons/:id" element={<WeaponDetail />} />
        <Route path="/weapons/:id/edit" element={<WeaponForm />} />
        <Route path="/log" element={<LogSession />} />
        <Route path="/log/:id/edit" element={<LogSession />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
