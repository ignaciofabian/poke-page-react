// URL base del backend. En producción se define con la variable VITE_API_URL
// (en el panel de Vercel), y en desarrollo se usa el backend local.
// Vite reemplaza import.meta.env.VITE_API_URL al compilar, así que si cambia
// hay que volver a hacer el build (o reiniciar `npm run dev`).
// Se quita la "/" final para poder escribir `${API_URL}/api/v1/...` sin duplicarla.
export const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000').replace(/\/$/, '')
