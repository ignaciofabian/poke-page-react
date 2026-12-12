import { vi } from 'vitest'

// utilidades para simular el backend en las pruebas

// crea un JWT de prueba (la firma no importa: el front solo lee "exp")
export function makeToken({ expiresIn = 3600, ...claims } = {}) {
  const encode = (value) =>
    btoa(JSON.stringify(value)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')
  const payload = { sub: 'abc123', exp: Math.floor(Date.now() / 1000) + expiresIn, ...claims }
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.firma`
}

export const cartas = [
  { id: 'pikachu', type: 'electrico', name: 'Pikachu', price: 15000, image: '/img/pikachu.png', featured: true },
  { id: 'bulbasaur', type: 'planta', name: 'Bulbasaur', price: 9000, image: '/img/bulbasaur.png' }
]

// reemplaza fetch por un backend falso.
// routes: { 'POST /auth/iniciar-sesion': respuesta | (detalle) => respuesta }
// cada respuesta es { status, body } o directamente el body (status 200).
// las rutas no definidas responden 404. devuelve el mock para revisar las llamadas.
export function mockApi(routes = {}) {
  const all = { 'GET /cards': [], ...routes }
  const fetchMock = vi.fn(async (url, options = {}) => {
    const method = options.method || 'GET'
    const path = new URL(url).pathname.replace(/^\/api\/v1/, '')
    const handler = all[`${method} ${path}`]
    const request = {
      method,
      path,
      headers: options.headers || {},
      body: options.body ? JSON.parse(options.body) : undefined
    }
    let result = typeof handler === 'function' ? handler(request) : handler
    if (result === undefined) result = { status: 404, body: { error: 'No encontrado.' } }
    const { status, body } =
      result && typeof result === 'object' && 'status' in result ? result : { status: 200, body: result }
    return {
      ok: status >= 200 && status < 300,
      status,
      json: async () => body
    }
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

// busca la llamada hecha a "METHOD /ruta" y devuelve sus datos
export function findCall(fetchMock, method, path) {
  const call = fetchMock.mock.calls.find(
    ([url, options = {}]) => (options.method || 'GET') === method && url.endsWith(`/api/v1${path}`)
  )
  if (!call) return undefined
  const [, options = {}] = call
  return { headers: options.headers || {}, body: options.body ? JSON.parse(options.body) : undefined }
}
