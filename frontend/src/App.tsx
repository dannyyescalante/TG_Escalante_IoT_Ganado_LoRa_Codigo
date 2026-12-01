import { useEffect, useState } from 'react'
import { getMe, logout, UNAUTHORIZED_EVENT, type SessionUser } from './api/client'
import { HerdMap } from './components/HerdMap'
import { Legend } from './components/Legend'
import { LoginScreen } from './components/LoginScreen'
import { POLL_INTERVAL_MS } from './config'
import { useGeofence } from './hooks/useGeofence'
import { useHerdPositions } from './hooks/useHerdPositions'

type AuthState =
  | { status: 'checking' }
  | { status: 'anonymous'; error: string | null }
  | { status: 'authenticated'; user: SessionUser }

export default function App() {
  const [auth, setAuth] = useState<AuthState>({ status: 'checking' })

  // Sesion persistente: la cookie sobrevive a recargar la pagina; /auth/me dice si sigue valida.
  useEffect(() => {
    let cancelled = false
    getMe()
      .then((user) => {
        if (!cancelled) setAuth(user ? { status: 'authenticated', user } : { status: 'anonymous', error: null })
      })
      .catch(() => {
        if (!cancelled) setAuth({ status: 'anonymous', error: 'No se pudo contactar al servidor.' })
      })
    return () => {
      cancelled = true
    }
  }, [])

  // Cualquier 401 de la API (sesion vencida) devuelve al login.
  useEffect(() => {
    const onUnauthorized = () => setAuth({ status: 'anonymous', error: 'La sesión expiró. Inicie sesión de nuevo.' })
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized)
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized)
  }, [])

  if (auth.status === 'checking') {
    return <div className="login" />
  }

  if (auth.status === 'anonymous') {
    return <LoginScreen initialError={auth.error} onLogin={(user) => setAuth({ status: 'authenticated', user })} />
  }

  const handleLogout = async () => {
    await logout().catch(() => undefined)
    setAuth({ status: 'anonymous', error: null })
  }

  return <Dashboard user={auth.user} onLogout={handleLogout} />
}

// Los hooks de datos viven aqui: solo consultan la API mientras hay sesion.
function Dashboard({ user, onLogout }: { user: SessionUser; onLogout: () => void }) {
  const { geofence, error: geofenceError } = useGeofence()
  const { positions, lastUpdated, error, loading } = useHerdPositions()

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>Collar IoT — Ubicación del ganado</h1>
          <p className="app-subtitle">Monitoreo por geocerca · se actualiza cada {POLL_INTERVAL_MS / 1000} s</p>
        </div>
        <div className="app-session">
          <span className="app-user">{user.username}</span>
          <button type="button" className="logout-button" onClick={onLogout}>
            Cerrar sesión
          </button>
        </div>
      </header>
      <main className="app-main">
        <HerdMap
          geofence={geofence}
          geofenceFailed={geofenceError !== null}
          positions={positions}
          positionsLoaded={!loading}
          lastUpdated={lastUpdated}
        />
        <Legend
          positions={positions}
          lastUpdated={lastUpdated}
          error={error}
          loading={loading}
          geofence={geofence}
          geofenceError={geofenceError}
        />
      </main>
    </div>
  )
}
