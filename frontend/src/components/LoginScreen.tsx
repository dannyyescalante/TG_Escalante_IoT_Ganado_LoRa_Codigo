import { useState, type FormEvent } from 'react'
import { login, type SessionUser } from '../api/client'

interface LoginScreenProps {
  onLogin: (user: SessionUser) => void
  initialError?: string | null
}

export function LoginScreen({ onLogin, initialError = null }: LoginScreenProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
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
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>

        {error && <p className="legend-message legend-message--error">{error}</p>}

        <button type="submit" className="login-button" disabled={submitting}>
          {submitting ? 'Ingresando…' : 'Ingresar'}
        </button>
      </form>
    </div>
  )
}
