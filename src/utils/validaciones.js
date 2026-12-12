// validaciones de formularios. usan las mismas reglas que el backend, asi el
// usuario ve el error antes de enviar y no recibe un 400 del servidor.
// cada funcion devuelve '' si el valor es valido o el mensaje de error.

// mismo formato de correo que valida el backend (storeRoutes.ts)
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const TIPOS_CARTA = ['fuego', 'agua', 'planta', 'electrico', 'psiquico', 'normal', 'lucha']

export function validarEmail(value) {
  const email = value.trim()
  if (email === '') return 'Escribe tu correo electrónico.'
  if (email.length > 254 || !EMAIL_REGEX.test(email)) {
    return 'Escribe un correo válido, por ejemplo nombre@correo.cl.'
  }
  return ''
}

// en el login solo se exige que no este vacia; al registrarse, minimo 6 caracteres
export function validarPassword(value, { registro = false } = {}) {
  if (value === '') return 'Escribe tu contraseña.'
  if (value.length > 256) return 'La contraseña no puede tener más de 256 caracteres.'
  if (registro && value.length < 6) return 'La contraseña debe tener al menos 6 caracteres.'
  return ''
}

export function validarConfirmacion(password, confirmacion) {
  if (confirmacion === '') return 'Repite tu contraseña.'
  if (password !== confirmacion) return 'Las contraseñas no coinciden.'
  return ''
}

export function validarNombre(value, max = 60) {
  const nombre = value.trim()
  if (nombre === '') return 'Escribe un nombre.'
  if (nombre.length > max) return `El nombre no puede tener más de ${max} caracteres.`
  return ''
}

export function validarPrecio(value) {
  const texto = String(value).trim()
  if (texto === '') return 'Escribe un precio.'
  // solo digitos: "1.000" no se acepta porque Number() lo leeria como 1
  const precio = Number(texto)
  if (!/^\d+$/.test(texto) || !Number.isSafeInteger(precio) || precio <= 0) {
    return 'El precio debe ser un número entero mayor a 0, sin puntos ni decimales.'
  }
  return ''
}

export function validarImagen(value) {
  const imagen = value.trim()
  // la imagen es opcional: si se deja vacia el backend usa una por defecto
  if (imagen === '') return ''
  if (!/^(https?:\/\/|\/)\S+$/.test(imagen)) {
    return 'La imagen debe ser una URL que empiece con http://, https:// o /.'
  }
  return ''
}

// valida todo el formulario de login o registro de una vez
export function validarFormularioCuenta({ modo, nombre, email, password, confirmacion }) {
  const errores = { email: validarEmail(email) }
  if (modo === 'recover') return errores
  const registro = modo === 'register'
  errores.password = validarPassword(password, { registro })
  if (registro) {
    errores.nombre = validarNombre(nombre)
    errores.confirmacion = validarConfirmacion(password, confirmacion)
  }
  return errores
}

// valida el formulario de cartas del panel de administracion
export function validarFormularioCarta({ name, type, price, image }) {
  return {
    name: validarNombre(name, 40),
    type: TIPOS_CARTA.includes(type) ? '' : 'Elige un tipo de la lista.',
    price: validarPrecio(price),
    image: validarImagen(image)
  }
}

// true si ningun campo tiene mensaje de error
export function sinErrores(errores) {
  return Object.values(errores).every((mensaje) => !mensaje)
}
