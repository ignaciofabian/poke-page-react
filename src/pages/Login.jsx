import { useState } from 'react'
import { Link, Navigate } from 'react-router'
import { authenticateUser, registerUser } from '../services/userService'
import { Campo } from '../components/Campo'
import { sinErrores, validarFormularioCuenta } from '../utils/validaciones'
import '../assets/CSS/login.css'

export function Login({ mode = 'login', user, login, notice = '' }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmacion, setConfirmacion] = useState('')
  const [name, setName] = useState('')
  const [remember, setRemember] = useState(false)
  // mensaje general (por ejemplo "tu sesion expiro", que llega desde App.jsx)
  const [message, setMessage] = useState(notice)
  // errores de cada campo; se muestran despues del primer intento de envio
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [sending, setSending] = useState(false)

  // con sesion iniciada se redirige segun el rol que mando el backend:
  // el admin a su panel y el resto a "Mi cuenta". tambien es lo que ocurre
  // justo despues de iniciar sesion, cuando login() guarda el usuario
  if (user) {
    return <Navigate to={user.rol === 'admin' ? '/admin' : '/mi-cuenta'} replace />
  }

  let title = 'Inicia sesión para continuar'
  let buttonText = 'INICIAR SESIÓN'
  if (mode === 'register') {
    title = 'Crea tu cuenta'
    buttonText = 'CREAR CUENTA'
  }
  if (mode === 'recover') {
    title = 'Recuperar acceso'
    buttonText = 'RECUPERAR CONTRASEÑA'
  }

  function validar(values) {
    return validarFormularioCuenta({
      modo: mode,
      nombre: name,
      email,
      password,
      confirmacion,
      ...values
    })
  }

  // al escribir, si ya se intento enviar, se vuelve a validar ese campo
  function cambiar(setter, campo) {
    return (event) => {
      setter(event.target.value)
      if (submitted) setErrors(validar({ [campo]: event.target.value }))
    }
  }

  async function submit(event) {
    // evitar que el formulario recargue la pagina
    event.preventDefault()
    setSubmitted(true)
    const nuevosErrores = validar({})
    setErrors(nuevosErrores)
    // no se envia nada al backend si algun campo es invalido
    if (!sinErrores(nuevosErrores)) {
      setMessage('Revisa los campos marcados.')
      return
    }
    if (mode === 'recover') {
      setMessage(
        'La recuperación de contraseña no está disponible en este momento. Contáctanos para solicitar ayuda.'
      )
      return
    }
    // flujo de autenticacion:
    // 1. se envian las credenciales al backend (POST /auth/registro o /auth/iniciar-sesion)
    // 2. el backend responde { email, nombre, rol, token }
    // 3. login() de App.jsx guarda esa sesion (con el token) en el navegador
    // 4. al haber usuario, este componente redirige segun el rol (ver arriba)
    setSending(true)
    setMessage('')
    try {
      const account =
        mode === 'register'
          ? await registerUser(email, password, name.trim())
          : await authenticateUser(email, password)
      login(account, remember)
    } catch (error) {
      // 401 = correo o contraseña incorrectos (o cuenta bloqueada)
      // otros errores (400, 409, sin conexion) muestran el mensaje del backend
      setMessage(
        error.status === 401 ? 'El correo o la contraseña son incorrectos.' : error.message
      )
      setSending(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="card-decoration">
          <div className="pokeball">
            <span />
          </div>
        </div>
        <div className="login-header">
          <h1>PokeStore</h1>
          <p>{title}</p>
        </div>
        {/* noValidate: la validacion la hace JS para mostrar mensajes propios bajo cada campo */}
        <form onSubmit={submit} noValidate>
          {mode === 'register' && (
            <Campo
              id="name"
              label="Nombre"
              value={name}
              onChange={cambiar(setName, 'nombre')}
              error={errors.nombre}
              required
              maxLength={60}
              autoComplete="name"
              placeholder="Ash Ketchum"
            />
          )}
          <Campo
            id="input-email"
            label="Correo electrónico"
            type="email"
            placeholder="correo@ejemplo.com"
            value={email}
            onChange={cambiar(setEmail, 'email')}
            error={errors.email}
            required
            maxLength={254}
            autoComplete="email"
          />
          {mode !== 'recover' && (
            <>
              <Campo
                id="input-password"
                label="Contraseña"
                type="password"
                value={password}
                onChange={cambiar(setPassword, 'password')}
                error={errors.password}
                hint={mode === 'register' ? 'Mínimo 6 caracteres.' : undefined}
                required
                minLength={mode === 'register' ? 6 : undefined}
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
              />
              {mode === 'register' && (
                <Campo
                  id="input-confirmacion"
                  label="Repite la contraseña"
                  type="password"
                  value={confirmacion}
                  onChange={cambiar(setConfirmacion, 'confirmacion')}
                  error={errors.confirmacion}
                  required
                  autoComplete="new-password"
                />
              )}
              <div className="login-options">
                <label className="remember">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(event) => setRemember(event.target.checked)}
                  />{' '}
                  Recordarme
                </label>
                <Link to="/recuperar" className="forgot">
                  ¿Olvidaste tu contraseña?
                </Link>
              </div>
            </>
          )}
          <p role="status">{message}</p>
          <button type="submit" disabled={sending}>
            {sending ? 'ENVIANDO…' : buttonText}
          </button>
        </form>
        <div className="register">
          {mode === 'login' && (
            <p>
              ¿No tienes una cuenta? <Link to="/registro">Regístrate</Link>
            </p>
          )}
          {mode !== 'login' && (
            <p>
              <Link to="/login">Volver a iniciar sesión</Link>
            </p>
          )}
          <Link to="/">Volver a la tienda</Link>
        </div>
      </section>
    </main>
  )
}
