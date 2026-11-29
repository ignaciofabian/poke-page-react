// URL base del backend. En producción se define con la variable VITE_API_URL
// (por ejemplo en Render), y en desarrollo se usa el backend local.
export const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000').replace(/\/$/, '')
