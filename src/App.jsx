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
import { updateProfile } from './services/userService'
import { API_URL } from './config'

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

export default function App() {
  const navigate = useNavigate()
  const location = useLocation()

  // guardar aqui los datos que usan varias paginas
  const [cart, setCart] = useState(() =>
    readSavedData(localStorage, 'pokestore-cart', [])
  )
  const [orders, setOrders] = useState(() =>
    readSavedData(localStorage, 'pokestore-orders', [])
  )
  // sesion actual: { email, name, rol, token } o null si no hay sesion
  // al recargar la pagina se recupera de localStorage ("Recordarme") o de
  // sessionStorage (se borra al cerrar la pestaña)
  const [user, setUser] = useState(() => {
    const savedUser =
      readSavedData(localStorage, 'pokestore-user', null) ||
      readSavedData(sessionStorage, 'pokestore-user', null)
    // las sesiones antiguas (sin token del backend) ya no sirven
    return savedUser && savedUser.token ? savedUser : null
  })
  const [cartOpen, setCartOpen] = useState(false)
  // cartas del backend para armar el carrito
  const [cards, setCards] = useState([])

  // GET /api/v1/cards es publico, no necesita token
  useEffect(() => {
    fetch(`${API_URL}/api/v1/cards`)
      .then((response) => response.json())
      .then((data) => setCards(data))
  }, [])

  // guardar el carrito para no perderlo al recargar
  useEffect(() => {
    localStorage.setItem('pokestore-cart', JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    localStorage.setItem('pokestore-orders', JSON.stringify(orders))
  }, [orders])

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
  // se guarda en un solo almacenamiento segun "Recordarme" y en el estado,
  // asi todas las paginas reciben el token por props
  function login(account, remember) {
    localStorage.removeItem('pokestore-user')
    sessionStorage.removeItem('pokestore-user')
    if (remember) {
      localStorage.setItem('pokestore-user', JSON.stringify(account))
    } else {
      sessionStorage.setItem('pokestore-user', JSON.stringify(account))
    }
    setUser(account)
  }

  // cerrar sesion solo borra el token del navegador; el backend no guarda
  // sesiones, el token sigue siendo valido hasta que vence (1 hora)
  function logout() {
    localStorage.removeItem('pokestore-user')
    sessionStorage.removeItem('pokestore-user')
    setUser(null)
    setCartOpen(false)
    navigate('/login')
  }

  // PATCH /auth/perfil con el token del usuario; si el backend responde con
  // error, updateProfile lanza y MiCuenta muestra el mensaje
  // si sale bien, se actualiza la sesion guardada en el mismo almacenamiento
  async function updateUser(name) {
    const savedName = await updateProfile(user.token, name.trim())
    const account = { ...user, name: savedName }
    if (localStorage.getItem('pokestore-user')) {
      localStorage.setItem('pokestore-user', JSON.stringify(account))
    } else {
      sessionStorage.setItem('pokestore-user', JSON.stringify(account))
    }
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

  function checkout() {
    if (!user || items.length === 0) {
      return
    }
    const order = {
      id: String(Date.now()),
      email: user.email,
      date: new Date().toISOString(),
      items: items,
      total: total
    }
    setOrders([...orders, order])
    setCart([])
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
          element={<Login key="login" user={user} login={login} />}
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
            <MiCuenta
              user={user}
              updateUser={updateUser}
              logout={logout}
              orders={orders}
            />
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
