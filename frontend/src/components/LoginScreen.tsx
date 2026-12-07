import { useState, type FormEvent } from 'react'
import { login, type SessionUser } from '../api/client'
import { COW_SVG } from './cowIcon'

interface LoginScreenProps {
  onLogin: (user: SessionUser) => void
  initialError?: string | null
}

// Iconos de ojo abierto/tachado (trazo simple, heredan el color del boton).
const EYE_PATHS = (
  <>
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </>
)

function EyeIcon({ crossed }: { crossed: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {EYE_PATHS}
      {crossed && <path d="M3 3l18 18" />}
    </svg>
  )
}

export function LoginScreen({ onLogin, initialError = null }: LoginScreenProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(initialError)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const user = await login(username, password)
      if (user) {
        onLogin(user)
      } else {
        setError('Usuario o contraseña incorrectos.')
        setPassword('')
      }
    } catch {
      setError('No se pudo contactar al servidor. Intente de nuevo.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="login">
      <form className="login-card" onSubmit={handleSubmit}>
        {/* Misma vaca de los marcadores del mapa (SVG fijo del codigo, no viene del usuario). */}
        <div className="login-logo" dangerouslySetInnerHTML={{ __html: COW_SVG }} />
        <h1 className="login-title">Collar IoT — Ubicación del ganado</h1>
        <p className="login-subtitle">Inicie sesión para ver el monitoreo.</p>

        <label className="login-field">
          <span>Usuario</span>
          <input
            type="text"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
            autoFocus
          />
        </label>

        <label className="login-field">
          <span>Contraseña</span>
          <div className="password-input">
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              title={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            >
              <EyeIcon crossed={showPassword} />
            </button>
          </div>
        </label>

        {error && <p className="legend-message legend-message--error">{error}</p>}

        <button type="submit" className="login-button" disabled={submitting}>
          {submitting ? 'Ingresando…' : 'Ingresar'}
        </button>
      </form>
    </div>
  )
}
