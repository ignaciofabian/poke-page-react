// lectura del JWT en el navegador.
// el contenido de un JWT (la parte del medio) no esta cifrado, solo codificado en
// base64url, asi que se puede leer sin la clave. el front lo usa solo para saber
// cuando vence; la firma la verifica siempre el backend.

// devuelve la fecha de vencimiento en milisegundos o null si el token no es valido
export function getTokenExpiration(token) {
  try {
    const payload = token.split('.')[1]
    // base64url usa - y _ en vez de + y /, y no lleva el relleno "="
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
    const { exp } = JSON.parse(atob(padded))
    return typeof exp === 'number' ? exp * 1000 : null
  } catch {
    return null
  }
}

export function isTokenExpired(token, now = Date.now()) {
  const expiration = getTokenExpiration(token)
  return expiration === null || expiration <= now
}

// se renueva 5 minutos antes de que venza
export const RENEW_BEFORE_MS = 5 * 60 * 1000

// milisegundos que faltan para renovar (0 si ya hay que hacerlo)
export function msUntilRenewal(token, now = Date.now()) {
  const expiration = getTokenExpiration(token)
  if (expiration === null) return 0
  return Math.max(expiration - RENEW_BEFORE_MS - now, 0)
}
