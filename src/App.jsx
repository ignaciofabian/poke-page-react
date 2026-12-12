import { useEffect, useState } from 'react'
import { Link, Route, Routes, useLocation, useNavigate } from 'react-router'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { Inicio } from './pages/Inicio'
import { Cartas } from './pages/Cartas'
import { Nosotros } from './pages/Nosotros'
import { Login } from './pages/Login'
import { MiCuenta } from './pages/MiCuenta'
import { Productos } from './pages/Productos'
import { Admin } from './pages/Admin'
import {
  createOrder,
  getCards,
  renewSession,
  setUnauthorizedHandler,
  updateProfile
} from './services/userService'
import { isTokenExpired, msUntilRenewal } from './utils/token'

// clave donde se guarda la sesion { email, name, rol, token }
export const SESSION_KEY = 'pokestore-user'
export const SESSION_EXPIRED_MESSAGE = 'Tu sesión expiró. Inicia sesión nuevamente.'

// lee un valor json guardado; si no existe o esta dañado devuelve initialValue
function readSavedData(storage, key, initialValue) {
  try {
    const saved = storage.getItem(key)
    if (saved) {
      return JSON.parse(saved)
    }
  } catch {
    return initialValue
  }
  return initialValue
}

function clearStoredSession() {
  localStorage.removeItem(SESSION_KEY)
  sessionStorage.removeItem(SESSION_KEY)
}

// sesion guardada al recargar la pagina: localStorage ("Recordarme") o
// sessionStorage (se borra al cerrar la pestaña). si no tiene token o el token
// ya vencio, se descarta para no mostrar una sesion que el backend va a rechazar
function readStoredSession() {
  const saved =
    readSavedData(localStorage, SESSION_KEY, null) ||
    readSavedData(sessionStorage, SESSION_KEY, null)
  if (!saved || !saved.token || isTokenExpired(saved.token)) {
    clearStoredSession()
    return null
  }
  return saved
}

// guarda la sesion en un solo almacenamiento. si no se indica "remember", se
// usa el mismo donde ya estaba (al renovar el token o cambiar el nombre)
function saveSession(account, remember = localStorage.getItem(SESSION_KEY) !== null) {
  clearStoredSession()
  const storage = remember ? localStorage : sessionStorage
  storage.setItem(SESSION_KEY, JSON.stringify(account))
}

export default function App() {
  const navigate = useNavigate()
  const location = useLocation()

  // guardar aqui los datos que usan varias paginas
  const [cart, setCart] = useState(() =>
    readSavedData(localStorage, 'pokestore-cart', [])
  )
  const [user, setUser] = useState(readStoredSession)
  // aviso que muestra el login cuando la sesion se cerro sola (token vencido)
  const [authNotice, setAuthNotice] = useState('')
  const [cartOpen, setCartOpen] = useState(false)
  // cartas del backend para armar el carrito
  const [cards, setCards] = useState([])
  const token = user?.token

  // GET /api/v1/cards es publico, no necesita token
  useEffect(() => {
    getCards()
      .then((data) => setCards(data))
      .catch(() => setCards([]))
  }, [])

  // guardar el carrito para no perderlo al recargar
  useEffect(() => {
    localStorage.setItem('pokestore-cart', JSON.stringify(cart))
  }, [cart])

  // si el backend rechaza el token (401: vencio o la cuenta fue bloqueada),
  // userService llama a esta funcion: se cierra la sesion y se vuelve al login
  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearStoredSession()
      setAuthNotice(SESSION_EXPIRED_MESSAGE)
      setUser(null)
      setCartOpen(false)
      navigate('/login')
    })
    return () => setUnauthorizedHandler(null)
  }, [navigate])

  // renovacion del token: 5 minutos antes de que venza se pide uno nuevo a
  // POST /auth/renovar. asi la sesion sigue activa mientras se use la pagina.
  // si la renovacion responde 401, el manejador de arriba cierra la sesion.
  useEffect(() => {
    if (!token) return
    const timer = setTimeout(async () => {
      try {
        const renewed = await renewSession(token)
        saveSession(renewed)
        setUser(renewed)
      } catch {
        // sin conexion: el token sigue sirviendo hasta que venza
      }
    }, msUntilRenewal(token))
    return () => clearTimeout(timer)
  }, [token])

  function addItem(id, quantity = 1) {
    const existingItem = cart.find((item) => item.id === id)
    if (existingItem) {
      const updatedCart = cart.map((item) => {
        if (item.id === id) {
          return { id: item.id, quantity: item.quantity + quantity }
        }
        return item
      })
      setCart(updatedCart)
    } else {
      setCart([...cart, { id: id, quantity: quantity }])
    }
    setCartOpen(true)
  }

  function changeQuantity(id, quantity) {
    if (quantity <= 0) {
      setCart(cart.filter((item) => item.id !== id))
      return
    }
    const updatedCart = cart.map((item) => {
      if (item.id === id) {
        return { id: item.id, quantity: quantity }
      }
      return item
    })
    setCart(updatedCart)
  }

  // account viene del backend: { email, name, rol, token }
  // (Login.jsx lo obtiene con authenticateUser o registerUser)
  function login(account, remember) {
    saveSession(account, remember)
    setAuthNotice('')
    setUser(account)
  }

  // cerrar sesion borra el token del navegador
  function logout() {
    clearStoredSession()
    setUser(null)
    setCartOpen(false)
    navigate('/login')
  }

  // PATCH /auth/perfil con el token del usuario
  async function updateUser(name) {
    const savedName = await updateProfile(user.token, name.trim())
    const account = { ...user, name: savedName }
    saveSession(account)
    setUser(account)
  }

  // calcular el total usando las cantidades del carrito
  const items = []
  let total = 0
  let count = 0
  for (const item of cart) {
    const product = cards.find((card) => card.id === item.id)
    if (product) {
      items.push({ id: item.id, quantity: item.quantity, product: product })
      total = total + product.price * item.quantity
      count = count + item.quantity
    }
  }

  // POST /orders: el backend guarda el pedido y calcula el total con sus precios.
  // el carrito solo se vacia si el pedido se guardo bien; si falla, el error
  // llega al Header, que lo muestra en el carrito
  async function checkout() {
    if (!user || items.length === 0) {
      return null
    }
    const order = await createOrder(user.token, items)
    setCart([])
    return order
  }

  const isLoginPage =
    location.pathname === '/login' ||
    location.pathname === '/registro' ||
    location.pathname === '/recuperar'

  return (
    <>
      {!isLoginPage && (
        <Header
          items={items}
          total={total}
          count={count}
          cartOpen={cartOpen}
          setCartOpen={setCartOpen}
          changeQuantity={changeQuantity}
          user={user}
          isAdmin={user !== null && user.rol === 'admin'}
          logout={logout}
          checkout={checkout}
        />
      )}
      <Routes>
        <Route path="/" element={<Inicio addItem={addItem} />} />
        <Route path="/cartas" element={<Cartas addItem={addItem} />} />
        <Route path="/nosotros" element={<Nosotros />} />
        <Route
          path="/login"
          element={<Login key="login" user={user} login={login} notice={authNotice} />}
        />
        <Route
          path="/registro"
          element={
            <Login key="registro" mode="register" user={user} login={login} />
          }
        />
        <Route
          path="/recuperar"
          element={
            <Login key="recuperar" mode="recover" user={user} login={login} />
          }
        />
        <Route
          path="/mi-cuenta"
          element={
            <MiCuenta user={user} updateUser={updateUser} logout={logout} />
          }
        />
        <Route path="/admin" element={<Admin user={user} />} />
        <Route
          path="/productos/:id"
          element={<Productos key={location.pathname} addItem={addItem} />}
        />
        <Route
          path="*"
          element={
            <main className="catalogo">
              <h1>Página no encontrada</h1>
              <Link to="/">Volver al inicio</Link>
            </main>
          }
        />
      </Routes>
      {!isLoginPage && <Footer />}
    </>
  )
}
