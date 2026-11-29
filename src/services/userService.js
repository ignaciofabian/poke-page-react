import { API_URL } from '../config'

// servicio de cuentas: todo se valida y se guarda en el backend.
// el backend devuelve un token JWT que se manda en las rutas protegidas.

export const ADMIN_EMAIL = 'admin@pokestore.cl'

// hace la peticion y lanza un error con el mensaje del backend si falla
export async function request(path, { token, method = 'GET', body } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`
  const response = await fetch(`${API_URL}/api/v1${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  })
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    const error = new Error(data?.error || 'No se pudo completar la operación.')
    error.status = response.status
    throw error
  }
  return data
}

// el backend usa "nombre"; en el front usamos "name"
function toAccount(session) {
  return { email: session.email, name: session.nombre, rol: session.rol, token: session.token }
}

export async function authenticateUser(email, password) {
  const session = await request('/auth/iniciar-sesion', { method: 'POST', body: { email, password } })
  return toAccount(session)
}

export async function registerUser(email, password, name) {
  const session = await request('/auth/registro', {
    method: 'POST',
    body: { email, password, nombre: name }
  })
  return toAccount(session)
}

export async function updateProfile(token, name) {
  const data = await request('/auth/perfil', { token, method: 'PATCH', body: { nombre: name } })
  return data.nombre
}

export async function getUsers(token) {
  const users = await request('/admin/users', { token })
  return users.map((user) => ({ email: user.email, name: user.nombre, blocked: user.blocked, rol: user.rol }))
}

export function setBlocked(token, email, blocked) {
  return request(`/admin/users/${encodeURIComponent(email)}`, { token, method: 'PATCH', body: { blocked } })
}

export function deleteUser(token, email) {
  return request(`/admin/users/${encodeURIComponent(email)}`, { token, method: 'DELETE' })
}
