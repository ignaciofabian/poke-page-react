import { useEffect, useState } from 'react'
import { Navigate } from 'react-router'
import { money } from '../utils/money'
import { getMyOrders } from '../services/userService'
import { Campo } from '../components/Campo'
import { validarNombre } from '../utils/validaciones'
import '../assets/CSS/mi-cuenta.css'

export function MiCuenta({ user, updateUser, logout }) {
  const [name, setName] = useState(user ? user.name : '')
  const [nameError, setNameError] = useState('')
  const [message, setMessage] = useState('')
  // pedidos guardados en el backend (GET /orders/mine con el token)
  const [orders, setOrders] = useState([])
  const [loadingOrders, setLoadingOrders] = useState(true)
  const [ordersError, setOrdersError] = useState('')
  const token = user?.token

  useEffect(() => {
    if (!token) return
    let active = true
    getMyOrders(token)
      .then((data) => active && setOrders(data))
      .catch((error) => active && setOrdersError(error.message))
      .finally(() => active && setLoadingOrders(false))
    // si el componente se desmonta antes de la respuesta, no se actualiza el estado
    return () => {
      active = false
    }
  }, [token])

  // sin sesion se manda al login. esto es solo para la interfaz: quien
  // protege los datos es el backend, que revisa el token en cada peticion
  if (!user) {
    return <Navigate to="/login" replace />
  }

  async function update(event) {
    event.preventDefault()
    const error = validarNombre(name)
    setNameError(error)
    if (error) {
      setMessage('')
      return
    }
    try {
      await updateUser(name)
      setMessage('Datos actualizados.')
    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <main className="cuenta-contenedor">
      <section className="bienvenida">
        <h2>Mi cuenta</h2>
        <p>Administra tus datos y revisa tus pedidos.</p>
      </section>
      {/* grilla de Bootstrap: una columna en pantallas chicas y dos desde lg */}
      <div className="row g-4">
        <div className="col-12 col-lg-6">
          <section className="cuenta-card h-100">
            <h2>👤 Mis datos</h2>
            <form onSubmit={update} noValidate>
              <Campo
                id="nombre"
                label="Nombre"
                value={name}
                onChange={(event) => {
                  setName(event.target.value)
                  if (nameError) setNameError(validarNombre(event.target.value))
                }}
                error={nameError}
                required
                maxLength={60}
                autoComplete="name"
              />
              <Campo
                id="email"
                label="Correo electrónico"
                type="email"
                value={user.email}
                readOnly
                hint="El correo no se puede cambiar."
              />
              <button className="btn-actualizar" type="submit">
                Actualizar datos
              </button>
              <p role="status">{message}</p>
            </form>
          </section>
        </div>
        <div className="col-12 col-lg-6">
          <section className="cuenta-card h-100">
            <h2>📦 Mis pedidos</h2>
            <div className="lista-pedidos">
              {loadingOrders && <p>Cargando pedidos…</p>}
              {ordersError && <p role="alert">{ordersError}</p>}
              {orders.map((order) => (
                <article key={order._id}>
                  <h3>Pedido #{order._id.slice(-6).toUpperCase()}</h3>
                  <p>{new Date(order.createdAt).toLocaleString('es-CL')}</p>
                  <ul>
                    {order.items.map((item) => (
                      <li key={item.cardId}>
                        {item.name} × {item.quantity} · {money(item.price * item.quantity)}
                      </li>
                    ))}
                  </ul>
                  <p>Total: {money(order.total)}</p>
                </article>
              ))}
              {!loadingOrders && !ordersError && orders.length === 0 && (
                <div className="sin-pedidos">
                  <p>Todavía no tienes pedidos.</p>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
      <div className="cerrar-sesion-contenedor">
        <button className="btn-cerrar-sesion" onClick={logout}>
          Cerrar sesión
        </button>
      </div>
    </main>
  )
}
