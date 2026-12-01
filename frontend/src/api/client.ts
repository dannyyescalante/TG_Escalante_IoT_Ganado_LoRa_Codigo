import type { Animal, Geofence, GeofenceEvent, LocationReading } from '../types'

// Vite reenvia /api al backend (ver vite.config.ts).
const API_BASE = '/api'

// Se emite cuando el backend responde 401: App vuelve a mostrar el login.
export const UNAUTHORIZED_EVENT = 'auth:unauthorized'

export class UnauthorizedError extends Error {
  constructor() {
    super('La sesión expiró o no es válida.')
  }
}

// La cookie de sesion es httpOnly: el navegador la envia sola con credentials: 'include'.
async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, { credentials: 'include' })
  if (response.status === 401) {
    window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
    throw new UnauthorizedError()
  }
  if (!response.ok) {
    throw new Error(`GET ${path} respondió ${response.status}`)
  }
  return response.json() as Promise<T>
}

export function getAnimals(): Promise<Animal[]> {
  return getJson<Animal[]>('/animals')
}

export async function getLatestLocation(animalId: number): Promise<LocationReading | null> {
  const readings = await getJson<LocationReading[]>(`/locations/${animalId}?limit=1`)
  return readings[0] ?? null
}

export function getGeofence(): Promise<Geofence> {
  return getJson<Geofence>('/geofence')
}

export function getEvents(): Promise<GeofenceEvent[]> {
  return getJson<GeofenceEvent[]>('/events')
}

// --- Sesion. Estas llamadas no emiten UNAUTHORIZED_EVENT: el 401 es su respuesta esperada.

export interface SessionUser {
  username: string
}

// null = sin sesion.
export async function getMe(): Promise<SessionUser | null> {
  const response = await fetch(`${API_BASE}/auth/me`, { credentials: 'include' })
  if (response.status === 401) return null
  if (!response.ok) throw new Error(`GET /auth/me respondió ${response.status}`)
  return response.json() as Promise<SessionUser>
}

// null = usuario o contraseña incorrectos.
export async function login(username: string, password: string): Promise<SessionUser | null> {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  if (response.status === 401) return null
  if (!response.ok) throw new Error(`POST /auth/login respondió ${response.status}`)
  return response.json() as Promise<SessionUser>
}

export async function logout(): Promise<void> {
  await fetch(`${API_BASE}/auth/logout`, { method: 'POST', credentials: 'include' })
}
