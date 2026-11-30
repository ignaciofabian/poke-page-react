import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { authenticateUser, registerUser } from '../services/userService'
import '../assets/CSS/login.css'

export function Login({ mode = 'login', user, login }) {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [remember, setRemember] = useState(false)
  const [message, setMessage] = useState('')

  // si ya hay sesion no tiene sentido mostrar el login
  if (user) {
    return <Navigate to="/mi-cuenta" replace />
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

  async function submit(event) {
    // evitar que el formulario recargue la pagina
    event.preventDefault()
    if (mode === 'recover') {
      setMessage(
        'La recuperación de contraseña no está disponible en este momento. Contáctanos para solicitar ayuda.'
      )
      return
    }
    if (mode === 'register' && name.trim() === '') {
      setMessage('Escribe un nombre.')
      return
    }
    // flujo de autenticacion:
    // 1. se envian las credenciales al backend (POST /auth/registro o /auth/iniciar-sesion)
    // 2. el backend responde { email, nombre, rol, token } y userService lo
    //    convierte en { email, name, rol, token }
    // 3. login() de App.jsx guarda esa sesion (con el token) en el navegador
    // 4. se redirige segun el rol que mando el backend
    try {
      const account =
        mode === 'register'
          ? await registerUser(email, password, name.trim())
          : await authenticateUser(email, password)
      login(account, remember)
      navigate(account.rol === 'admin' ? '/admin' : '/mi-cuenta')
    } catch (error) {
      // 401 = correo o contraseña incorrectos (o cuenta bloqueada)
      // otros errores (400, 409...) muestran el mensaje que manda el backend
      setMessage(
        error.status === 401 ? 'El correo o la contraseña son incorrectos.' : error.message
      )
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
        <form onSubmit={submit}>
          {mode === 'register' && (
            <div className="form-group">
              <label htmlFor="name">Nombre</label>
              <input
                id="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                maxLength={60}
              />
            </div>
          )}
          <div className="form-group">
            <label htmlFor="input-email">Correo electrónico</label>
            <input
              id="input-email"
              type="email"
              placeholder="correo@ejemplo.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoComplete="email"
            />
          </div>
          {mode !== 'recover' && (
            <>
              <div className="form-group">
                <label htmlFor="input-password">Contraseña</label>
                <input
                  id="input-password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                />
              </div>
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
          <button type="submit">{buttonText}</button>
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
