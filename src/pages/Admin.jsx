import { useEffect, useState } from 'react'
import { Navigate } from 'react-router'
import { money } from '../utils/money'
import * as userService from '../services/userService'
import { Campo } from '../components/Campo'
import { TIPOS_CARTA, sinErrores, validarFormularioCarta } from '../utils/validaciones'
import '../assets/CSS/mi-cuenta.css'
import '../assets/CSS/admin.css'

export function Admin({ user }) {
  const [products, setProducts] = useState([])
  const [users, setUsers] = useState([])
  const [orders, setOrders] = useState([])
  // datos del formulario de cartas
  const [editingId, setEditingId] = useState(null)
  const [name, setName] = useState('')
  const [type, setType] = useState('fuego')
  const [price, setPrice] = useState('')
  const [image, setImage] = useState('')
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')

  // el rol viene del backend al iniciar sesion. esta revision solo decide que
  // mostrar: el backend vuelve a revisar el token y el rol en cada ruta /admin
  const isAdmin = user !== null && user.rol === 'admin'
  // token del admin que se manda en la cabecera Authorization de cada peticion
  const token = user?.token

  // llama al backend y muestra el error si falla
  async function run(action) {
    try {
      await action()
    } catch (error) {
      setMessage(error.message)
    }
  }

  function loadCards() {
    return run(async () => setProducts(await userService.getCards()))
  }

  function loadUsers() {
    return run(async () => setUsers(await userService.getUsers(token)))
  }

  // al abrir el panel se cargan cartas (publico), usuarios y pedidos (con token)
  useEffect(() => {
    if (!isAdmin) return
    const showError = (error) => setMessage(error.message)
    userService.getCards().then(setProducts).catch(showError)
    userService.getUsers(token).then(setUsers).catch(showError)
    userService.getAllOrders(token).then(setOrders).catch(showError)
  }, [isAdmin, token])

  if (!isAdmin) {
    return <Navigate to="/" replace />
  }

  function clearForm() {
    setEditingId(null)
    setName('')
    setType('fuego')
    setPrice('')
    setImage('')
    setErrors({})
  }

  // vuelve a validar un campo mientras se escribe si ya tenia error
  function cambiar(setter, campo) {
    return (event) => {
      setter(event.target.value)
      if (errors[campo]) {
        const values = { name, type, price, image, [campo]: event.target.value }
        setErrors(validarFormularioCarta(values))
      }
    }
  }

  async function submit(event) {
    event.preventDefault()
    const nuevosErrores = validarFormularioCarta({ name, type, price, image })
    setErrors(nuevosErrores)
    if (!sinErrores(nuevosErrores)) {
      setMessage('Revisa los campos marcados.')
      return
    }
    const card = { name: name.trim(), type, price: Number(price), image: image.trim() }
    // editar: PUT /admin/cards/:id, agregar: POST /admin/cards (ambas con token)
    await run(async () => {
      await userService.request(editingId ? `/admin/cards/${editingId}` : '/admin/cards', {
        token,
        method: editingId ? 'PUT' : 'POST',
        body: card
      })
      setMessage(editingId ? 'Carta actualizada.' : 'Carta agregada.')
      clearForm()
      await loadCards()
    })
  }

  function edit(product) {
    setEditingId(product.id)
    setName(product.name)
    setType(product.type)
    setPrice(String(product.price))
    setImage(product.image)
    setErrors({})
    setMessage('')
  }

  async function removeProduct(product) {
    if (window.confirm(`¿Eliminar la carta ${product.name}?`)) {
      await run(async () => {
        await userService.request(`/admin/cards/${product.id}`, { token, method: 'DELETE' })
        setMessage('Carta eliminada.')
        await loadCards()
      })
    }
  }

  async function reset() {
    if (window.confirm('¿Volver a las cartas originales?')) {
      await run(async () => {
        await userService.request('/admin/cards/reset', { token, method: 'POST' })
        clearForm()
        await loadCards()
      })
    }
  }

  async function toggleUser(item) {
    await run(async () => {
      await userService.setBlocked(token, item.email, !item.blocked)
      await loadUsers()
    })
  }

  async function removeUser(email) {
    if (window.confirm(`¿Eliminar el usuario ${email}?`)) {
      await run(async () => {
        await userService.deleteUser(token, email)
        await loadUsers()
      })
    }
  }

  return (
    <main className="cuenta-contenedor">
      <section className="bienvenida">
        <h2>Panel de administración</h2>
        <p>
          {products.length} cartas · {users.length} usuarios · {orders.length} pedidos
        </p>
      </section>

      <div className="row g-4">
        <div className="col-12 col-lg-6">
          <section className="cuenta-card h-100">
            <h2>{editingId ? '✏️ Editar carta' : '➕ Agregar carta'}</h2>
            <form onSubmit={submit} noValidate>
              <Campo
                id="admin-nombre"
                label="Nombre"
                value={name}
                onChange={cambiar(setName, 'name')}
                error={errors.name}
                hint="Máximo 40 caracteres."
                required
                maxLength={40}
              />
              <Campo
                as="select"
                id="admin-tipo"
                label="Tipo"
                value={type}
                onChange={cambiar(setType, 'type')}
                error={errors.type}
              >
                {TIPOS_CARTA.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </Campo>
              <Campo
                id="admin-precio"
                label="Precio (CLP)"
                type="number"
                min="1"
                step="1"
                inputMode="numeric"
                value={price}
                onChange={cambiar(setPrice, 'price')}
                error={errors.price}
                hint="Número entero, sin puntos. Ejemplo: 15000."
                required
              />
              <Campo
                id="admin-imagen"
                label="URL de imagen (opcional)"
                type="url"
                value={image}
                onChange={cambiar(setImage, 'image')}
                error={errors.image}
                hint="Si la dejas vacía se usa una imagen por defecto."
                placeholder="https://images.pokemontcg.io/base1/58.png"
              />
              <button className="btn-actualizar" type="submit">
                {editingId ? 'Guardar cambios' : 'Agregar carta'}
              </button>
              {editingId && (
                <button className="admin-btn" type="button" onClick={clearForm}>
                  Cancelar
                </button>
              )}
              <p role="status">{message}</p>
            </form>
          </section>
        </div>

        <div className="col-12 col-lg-6">
          <section className="cuenta-card h-100">
            <h2>👥 Usuarios</h2>
            {users.length === 0 && <p>Todavía no hay usuarios registrados.</p>}
            <ul className="admin-lista">
              {users.map((item) => (
                <li key={item.email}>
                  <div>
                    <strong>{item.name}</strong>
                    <p>
                      {item.email} · {item.blocked ? 'Bloqueado' : 'Activo'}
                    </p>
                  </div>
                  {item.email !== user.email && (
                    <div>
                      <button className="admin-btn" onClick={() => toggleUser(item)}>
                        {item.blocked ? 'Desbloquear' : 'Bloquear'}
                      </button>
                      <button
                        className="admin-btn admin-btn-rojo"
                        onClick={() => removeUser(item.email)}
                      >
                        Eliminar
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <section className="cuenta-card admin-cartas">
        <h2>🃏 Cartas</h2>
        <ul className="admin-lista">
          {products.map((product) => (
            <li key={product.id}>
              <div>
                <strong>{product.name}</strong>
                <p>
                  {product.type} · {money(product.price)}
                </p>
              </div>
              <div>
                <button className="admin-btn" onClick={() => edit(product)}>
                  Editar
                </button>
                <button
                  className="admin-btn admin-btn-rojo"
                  onClick={() => removeProduct(product)}
                >
                  Eliminar
                </button>
              </div>
            </li>
          ))}
        </ul>
        <div className="cerrar-sesion-contenedor">
          <button className="btn-cerrar-sesion" onClick={reset}>
            Restaurar cartas originales
          </button>
        </div>
      </section>

      <section className="cuenta-card admin-cartas">
        <h2>📦 Pedidos</h2>
        {orders.length === 0 && <p>Todavía no hay pedidos.</p>}
        <ul className="admin-lista">
          {orders.map((order) => (
            <li key={order._id}>
              <div>
                <strong>
                  #{order._id.slice(-6).toUpperCase()} · {order.email}
                </strong>
                <p>
                  {new Date(order.createdAt).toLocaleString('es-CL')} ·{' '}
                  {order.items.reduce((sum, item) => sum + item.quantity, 0)} cartas
                </p>
              </div>
              <strong>{money(order.total)}</strong>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
