import { API_URL } from '../config'

// servicio de cuentas: todo se valida y se guarda en el backend.
// el backend devuelve un token JWT que se manda en las rutas protegidas.

// ya no se usa para dar permisos: el rol viene del backend (campo rol)
export const ADMIN_EMAIL = 'admin@pokestore.cl'

// hace la peticion y lanza un error con el mensaje del backend si falla
// - path: ruta despues de /api/v1 (por ejemplo '/auth/iniciar-sesion')
// - token: si viene, se agrega la cabecera "Authorization: Bearer <token>"
//   que el backend revisa en /auth/perfil y /admin/*
// - body: objeto que se envia como JSON
// si el backend responde con error (4xx o 5xx), se lanza un Error con:
//   error.message = el texto de { error: '...' } que manda el backend
//   error.status  = el codigo http (401 sin sesion, 403 sin permisos, etc.)
export async function request(path, { token, method = 'GET', body } = {}) {
  const headers = {}
  // el backend usa express.json(), que solo lee el cuerpo con este Content-Type
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`
  const response = await fetch(`${API_URL}/api/v1${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  })
  // si la respuesta no es JSON (por ejemplo un error html) se usa null
  const data = await response.json().catch(() => null)
  // fetch no lanza error con 401 o 500, hay que revisar response.ok a mano
  if (!response.ok) {
    const error = new Error(data?.error || 'No se pudo completar la operación.')
    error.status = response.status
    throw error
  }
  return data
}

// el backend usa "nombre"; en el front usamos "name"
// este objeto es la "sesion" que App.jsx guarda en localStorage o sessionStorage
function toAccount(session) {
  return { email: session.email, name: session.nombre, rol: session.rol, token: session.token }
}

// login: el backend responde { email, nombre, rol, token } o 401 si las credenciales no sirven
export async function authenticateUser(email, password) {
  const session = await request('/auth/iniciar-sesion', { method: 'POST', body: { email, password } })
  return toAccount(session)
}

// registro: si sale bien el backend ya devuelve un token, el usuario queda logueado
export async function registerUser(email, password, name) {
  const session = await request('/auth/registro', {
    method: 'POST',
    body: { email, password, nombre: name }
  })
  return toAccount(session)
}

// cambia el nombre del usuario logueado (ruta protegida, necesita token)
export async function updateProfile(token, name) {
  const data = await request('/auth/perfil', { token, method: 'PATCH', body: { nombre: name } })
  return data.nombre
}

// rutas de administrador: el backend responde 403 si el token no es de un admin
export async function getUsers(token) {
  const users = await request('/admin/users', { token })
  return users.map((user) => ({ email: user.email, name: user.nombre, blocked: user.blocked, rol: user.rol }))
}

// el correo va en la url, por eso se codifica (por ejemplo el @ y el +)
export function setBlocked(token, email, blocked) {
  return request(`/admin/users/${encodeURIComponent(email)}`, { token, method: 'PATCH', body: { blocked } })
}

export function deleteUser(token, email) {
  return request(`/admin/users/${encodeURIComponent(email)}`, { token, method: 'DELETE' })
}
