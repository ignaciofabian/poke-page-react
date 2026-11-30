import { useEffect, useState } from 'react'
import { Navigate } from 'react-router'
import { money } from '../utils/money'
import * as userService from '../services/userService'
import '../assets/CSS/mi-cuenta.css'
import '../assets/CSS/admin.css'

const types = ['fuego', 'agua', 'planta', 'electrico', 'psiquico', 'normal', 'lucha']

export function Admin({ user }) {
  const [products, setProducts] = useState([])
  const [users, setUsers] = useState([])
  // datos del formulario de cartas
  const [editingId, setEditingId] = useState(null)
  const [name, setName] = useState('')
  const [type, setType] = useState('fuego')
  const [price, setPrice] = useState('')
  const [image, setImage] = useState('')
  const [message, setMessage] = useState('')

  // el rol viene del backend al iniciar sesion. esta revision solo decide que
  // mostrar: aunque alguien edite el rol en localStorage, el backend vuelve a
  // revisar el token y el rol en cada ruta /admin y responde 401 o 403
  const isAdmin = user !== null && user.rol === 'admin'
  // token del admin que se manda en la cabecera Authorization de cada peticion
  const token = user?.token

  // llama al backend con el token del admin y muestra el error si falla
  async function run(action) {
    try {
      await action()
    } catch (error) {
      setMessage(error.message)
    }
  }

  function loadCards() {
    return run(async () => setProducts(await userService.request('/cards')))
  }

  function loadUsers() {
    return run(async () => setUsers(await userService.getUsers(token)))
  }

  // al abrir el panel se cargan las cartas (publico) y los usuarios (GET /admin/users con token)
  useEffect(() => {
    if (!isAdmin) return
    const showError = (error) => setMessage(error.message)
    userService.request('/cards').then(setProducts).catch(showError)
    userService.getUsers(token).then(setUsers).catch(showError)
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
  }

  async function submit(event) {
    event.preventDefault()
    const priceNumber = Number(price)
    if (name.trim() === '' || priceNumber <= 0) {
      setMessage('Escribe un nombre y un precio mayor a 0.')
      return
    }
    const card = { name: name.trim(), type, price: priceNumber, image: image.trim() }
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
    setPrice(product.price)
    setImage(product.image)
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
          {products.length} cartas · {users.length} usuarios
        </p>
      </section>

      <div className="cuenta-grid">
        <section className="cuenta-card">
          <h2>{editingId ? '✏️ Editar carta' : '➕ Agregar carta'}</h2>
          <form onSubmit={submit}>
            <div className="form-group">
              <label htmlFor="admin-nombre">Nombre</label>
              <input
                id="admin-nombre"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                maxLength={40}
              />
            </div>
            <div className="form-group">
              <label htmlFor="admin-tipo">Tipo</label>
              <select
                id="admin-tipo"
                value={type}
                onChange={(event) => setType(event.target.value)}
              >
                {types.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="admin-precio">Precio (CLP)</label>
              <input
                id="admin-precio"
                type="number"
                min="1"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="admin-imagen">URL de imagen (opcional)</label>
              <input
                id="admin-imagen"
                value={image}
                onChange={(event) => setImage(event.target.value)}
              />
            </div>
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

        <section className="cuenta-card">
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
    </main>
  )
}
