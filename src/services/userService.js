import { API_URL } from '../config'

// servicio de comunicacion con el backend (API REST en /api/v1).
// todo se valida y se guarda en el backend; el front solo envia datos y muestra
// lo que responde. el backend devuelve un token JWT que se manda en las rutas protegidas.

// funcion que App.jsx registra para cerrar la sesion cuando el backend rechaza el token
let onUnauthorized = null

export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler
}

// hace la peticion y lanza un error con el mensaje del backend si falla
// - path: ruta despues de /api/v1 (por ejemplo '/auth/iniciar-sesion')
// - token: si viene, se agrega la cabecera "Authorization: Bearer <token>"
// - body: objeto que se envia como JSON
// el error lanzado tiene error.message (texto del backend) y error.status (codigo http)
export async function request(path, { token, method = 'GET', body } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`
  let response
  try {
    response = await fetch(`${API_URL}/api/v1${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body)
    })
  } catch {
    // fetch solo lanza error si no hay conexion (servidor apagado, sin red, CORS)
    const error = new Error('No se pudo conectar con el servidor. Intenta de nuevo en unos segundos.')
    error.status = 0
    throw error
  }
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    const error = new Error(data?.error || 'No se pudo completar la operación.')
    error.status = response.status
    // 401 con token = la sesion vencio o la cuenta fue bloqueada: se cierra la sesion.
    // el 401 del login (sin token) solo significa credenciales incorrectas.
    if (response.status === 401 && token && onUnauthorized) onUnauthorized()
    throw error
  }
  return data
}

// ---------- catalogo (publico, sin token) ----------

export function getCards() {
  return request('/cards')
}

export function getCard(id) {
  return request(`/cards/${encodeURIComponent(id)}`)
}

// ---------- cuentas y sesion ----------

// el backend usa "nombre"; en el front usamos "name"
// este objeto es la "sesion" que App.jsx guarda en localStorage o sessionStorage
function toAccount(session) {
  return { email: session.email, name: session.nombre, rol: session.rol, token: session.token }
}

export async function authenticateUser(email, password) {
  const session = await request('/auth/iniciar-sesion', {
    method: 'POST',
    body: { email: email.trim(), password }
  })
  return toAccount(session)
}

export async function registerUser(email, password, name) {
  const session = await request('/auth/registro', {
    method: 'POST',
    body: { email: email.trim(), password, nombre: name }
  })
  return toAccount(session)
}

// pide un token nuevo con el token actual (todavia valido)
export async function renewSession(token) {
  const session = await request('/auth/renovar', { token, method: 'POST' })
  return toAccount(session)
}

export async function updateProfile(token, name) {
  const data = await request('/auth/perfil', { token, method: 'PATCH', body: { nombre: name } })
  return data.nombre
}

// ---------- pedidos (requieren sesion) ----------

// solo se envia que cartas y cuantas; el backend calcula precios y total
export function createOrder(token, cart) {
  const items = cart.map((item) => ({ id: item.id, quantity: item.quantity }))
  return request('/orders', { token, method: 'POST', body: { items } })
}

export function getMyOrders(token) {
  return request('/orders/mine', { token })
}

// ---------- administracion (requieren rol admin) ----------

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

export function getAllOrders(token) {
  return request('/admin/orders', { token })
}
