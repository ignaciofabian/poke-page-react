import { describe, expect, test } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import App, { SESSION_EXPIRED_MESSAGE, SESSION_KEY } from '../App'
import { cartas, findCall, makeToken, mockApi } from './api'

// pruebas de la aplicacion completa con el backend simulado (ver api.js)

const usuario = { email: 'ash@pokestore.cl', nombre: 'Ash', rol: 'user' }
const admin = { email: 'admin@pokestore.cl', nombre: 'Admin', rol: 'admin' }

function openPage(path = '/login') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  )
}

function fill(label, value) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}

function signIn(email, password, remember = false) {
  fill('Correo electrónico', email)
  fill('Contraseña', password)
  if (remember) fireEvent.click(screen.getByLabelText('Recordarme'))
  fireEvent.click(screen.getByRole('button', { name: 'INICIAR SESIÓN' }))
}

// deja una sesion guardada como si el usuario ya hubiera iniciado sesion
function storeSession(account = usuario, token = makeToken(), storage = sessionStorage) {
  const session = { email: account.email, name: account.nombre, rol: account.rol, token }
  storage.setItem(SESSION_KEY, JSON.stringify(session))
  return session
}

const pedido = {
  _id: '665f00000000000000abcdef',
  createdAt: '2026-12-01T12:00:00.000Z',
  total: 30000,
  items: [{ cardId: 'pikachu', name: 'Pikachu', price: 15000, quantity: 2 }]
}

describe('Inicio de sesión', () => {
  test('valida los campos antes de llamar al backend', () => {
    const fetchMock = mockApi()
    openPage()
    fireEvent.click(screen.getByRole('button', { name: 'INICIAR SESIÓN' }))
    expect(screen.getByText('Escribe tu correo electrónico.')).toBeInTheDocument()
    expect(screen.getByText('Escribe tu contraseña.')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Revisa los campos marcados.')
    expect(screen.getByLabelText('Correo electrónico')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText('Correo electrónico')).toHaveAttribute('aria-describedby', 'input-email-error')
    expect(findCall(fetchMock, 'POST', '/auth/iniciar-sesion')).toBeUndefined()
  })

  test('el error desaparece al corregir el campo', () => {
    openPage()
    fill('Correo electrónico', 'correo-malo')
    fireEvent.click(screen.getByRole('button', { name: 'INICIAR SESIÓN' }))
    expect(screen.getByText(/Escribe un correo válido/)).toBeInTheDocument()
    fill('Correo electrónico', 'ash@pokestore.cl')
    expect(screen.queryByText(/Escribe un correo válido/)).not.toBeInTheDocument()
  })

  test('muestra un mensaje si el correo o la contraseña son incorrectos', async () => {
    mockApi({ 'POST /auth/iniciar-sesion': { status: 401, body: { error: 'Credenciales inválidas.' } } })
    openPage()
    signIn('ash@pokestore.cl', 'incorrecta')
    expect(await screen.findByText('El correo o la contraseña son incorrectos.')).toBeInTheDocument()
    expect(sessionStorage.getItem(SESSION_KEY)).toBeNull()
    expect(localStorage.getItem(SESSION_KEY)).toBeNull()
  })

  test('muestra el mensaje del backend cuando no hay conexión', async () => {
    mockApi({ 'POST /auth/iniciar-sesion': () => { throw new TypeError('Failed to fetch') } })
    openPage()
    signIn('ash@pokestore.cl', '123456')
    expect(await screen.findByText(/No se pudo conectar con el servidor/)).toBeInTheDocument()
  })

  test('un cliente entra a "Mi cuenta", ve sus pedidos y la sesión dura solo la pestaña', async () => {
    const token = makeToken()
    const fetchMock = mockApi({
      'POST /auth/iniciar-sesion': { ...usuario, token },
      'GET /orders/mine': [pedido]
    })
    openPage()
    signIn('ash@pokestore.cl', '123456')
    expect(await screen.findByRole('heading', { name: 'Mi cuenta' })).toBeInTheDocument()
    expect(screen.getByLabelText('Nombre')).toHaveValue('Ash')
    expect(await screen.findByText('Pedido #ABCDEF')).toBeInTheDocument()
    expect(JSON.parse(sessionStorage.getItem(SESSION_KEY))).toMatchObject({ email: 'ash@pokestore.cl', token })
    expect(localStorage.getItem(SESSION_KEY)).toBeNull()
    expect(findCall(fetchMock, 'GET', '/orders/mine').headers.Authorization).toBe(`Bearer ${token}`)
    expect(screen.queryByRole('link', { name: 'Admin' })).not.toBeInTheDocument()
  })

  test('el administrador entra a su panel y "Recordarme" guarda la sesión en localStorage', async () => {
    mockApi({
      'POST /auth/iniciar-sesion': { ...admin, token: makeToken({ rol: 'admin' }) },
      'GET /admin/users': [{ email: 'ash@pokestore.cl', nombre: 'Ash', blocked: false, rol: 'user' }],
      'GET /admin/orders': [pedido],
      'GET /cards': cartas
    })
    openPage()
    signIn('admin@pokestore.cl', '123456', true)
    expect(await screen.findByRole('heading', { name: 'Panel de administración' })).toBeInTheDocument()
    expect(await screen.findByText('2 cartas · 1 usuarios · 1 pedidos')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(SESSION_KEY)).rol).toBe('admin')
    expect(sessionStorage.getItem(SESSION_KEY)).toBeNull()
  })

  test('cerrar sesión borra la sesión guardada', async () => {
    storeSession(usuario, makeToken(), localStorage)
    mockApi({ 'GET /orders/mine': [] })
    openPage('/mi-cuenta')
    expect(await screen.findByText('Todavía no tienes pedidos.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }))
    expect(screen.getByRole('button', { name: 'INICIAR SESIÓN' })).toBeInTheDocument()
    expect(localStorage.getItem(SESSION_KEY)).toBeNull()
    expect(sessionStorage.getItem(SESSION_KEY)).toBeNull()
  })
})

describe('Registro', () => {
  test('valida nombre, correo, largo de contraseña y confirmación', () => {
    openPage('/registro')
    fireEvent.click(screen.getByRole('button', { name: 'CREAR CUENTA' }))
    expect(screen.getByText('Escribe un nombre.')).toBeInTheDocument()
    expect(screen.getByText('Escribe tu correo electrónico.')).toBeInTheDocument()
    expect(screen.getByText('Escribe tu contraseña.')).toBeInTheDocument()
    expect(screen.getByText('Repite tu contraseña.')).toBeInTheDocument()
    fill('Contraseña', '123')
    fill('Repite la contraseña', '124')
    expect(screen.getByText('La contraseña debe tener al menos 6 caracteres.')).toBeInTheDocument()
    expect(screen.getByText('Las contraseñas no coinciden.')).toBeInTheDocument()
  })

  test('crea la cuenta en el backend e inicia sesión', async () => {
    const fetchMock = mockApi({
      'POST /auth/registro': { status: 201, body: { email: 'misty@pokestore.cl', nombre: 'Misty', rol: 'user', token: makeToken() } },
      'GET /orders/mine': []
    })
    openPage('/registro')
    fill('Nombre', '  Misty ')
    fill('Correo electrónico', 'misty@pokestore.cl')
    fill('Contraseña', 'Pokemon123!')
    fill('Repite la contraseña', 'Pokemon123!')
    fireEvent.click(screen.getByRole('button', { name: 'CREAR CUENTA' }))
    expect(await screen.findByRole('heading', { name: 'Mi cuenta' })).toBeInTheDocument()
    expect(findCall(fetchMock, 'POST', '/auth/registro').body).toEqual({
      email: 'misty@pokestore.cl',
      password: 'Pokemon123!',
      nombre: 'Misty'
    })
  })

  test('muestra el error del backend si el correo ya existe', async () => {
    mockApi({ 'POST /auth/registro': { status: 409, body: { error: 'El correo ya está registrado.' } } })
    openPage('/registro')
    fill('Nombre', 'Ash')
    fill('Correo electrónico', 'ash@pokestore.cl')
    fill('Contraseña', '123456')
    fill('Repite la contraseña', '123456')
    fireEvent.click(screen.getByRole('button', { name: 'CREAR CUENTA' }))
    expect(await screen.findByText('El correo ya está registrado.')).toBeInTheDocument()
  })
})

describe('Manejo del token', () => {
  test('descarta una sesión guardada con el token vencido', () => {
    storeSession(usuario, makeToken({ expiresIn: -10 }))
    openPage('/mi-cuenta')
    expect(screen.getByRole('button', { name: 'INICIAR SESIÓN' })).toBeInTheDocument()
    expect(sessionStorage.getItem(SESSION_KEY)).toBeNull()
  })

  test('si el backend rechaza el token, cierra la sesión y avisa en el login', async () => {
    storeSession()
    mockApi({ 'GET /orders/mine': { status: 401, body: { error: 'Inicia sesión nuevamente.' } } })
    openPage('/mi-cuenta')
    expect(await screen.findByText(SESSION_EXPIRED_MESSAGE)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'INICIAR SESIÓN' })).toBeInTheDocument()
    expect(sessionStorage.getItem(SESSION_KEY)).toBeNull()
  })

  test('renueva el token antes de que venza y guarda el nuevo', async () => {
    const nuevo = makeToken({ expiresIn: 3600 })
    storeSession(usuario, makeToken({ expiresIn: 60 }))
    const fetchMock = mockApi({ 'POST /auth/renovar': { ...usuario, token: nuevo }, 'GET /orders/mine': [] })
    openPage('/mi-cuenta')
    await waitFor(() => expect(JSON.parse(sessionStorage.getItem(SESSION_KEY)).token).toBe(nuevo))
    expect(findCall(fetchMock, 'POST', '/auth/renovar').headers.Authorization).toMatch(/^Bearer /)
  })
})

describe('Mi cuenta', () => {
  test('valida el nombre y lo actualiza en el backend', async () => {
    storeSession()
    const fetchMock = mockApi({ 'GET /orders/mine': [], 'PATCH /auth/perfil': { nombre: 'Ash Ketchum' } })
    openPage('/mi-cuenta')
    fill('Nombre', '   ')
    fireEvent.click(screen.getByRole('button', { name: 'Actualizar datos' }))
    expect(screen.getByText('Escribe un nombre.')).toBeInTheDocument()
    expect(findCall(fetchMock, 'PATCH', '/auth/perfil')).toBeUndefined()
    fill('Nombre', 'Ash Ketchum')
    fireEvent.click(screen.getByRole('button', { name: 'Actualizar datos' }))
    expect(await screen.findByText('Datos actualizados.')).toBeInTheDocument()
    expect(JSON.parse(sessionStorage.getItem(SESSION_KEY)).name).toBe('Ash Ketchum')
  })
})

describe('Carrito y pedidos', () => {
  test('sin sesión el carrito pide iniciar sesión', async () => {
    mockApi({ 'GET /cards': cartas })
    openPage('/cartas')
    const pikachu = (await screen.findByRole('heading', { name: 'Pikachu' })).closest('article')
    fireEvent.click(within(pikachu).getByRole('button', { name: 'Agregar al carro' }))
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión para continuar' }))
    expect(screen.getByRole('button', { name: 'INICIAR SESIÓN' })).toBeInTheDocument()
  })

  test('confirma el pedido en el backend y vacía el carrito', async () => {
    storeSession()
    const fetchMock = mockApi({
      'GET /cards': cartas,
      'POST /orders': { status: 201, body: pedido },
      'GET /orders/mine': [pedido]
    })
    openPage('/cartas')
    const pikachu = (await screen.findByRole('heading', { name: 'Pikachu' })).closest('article')
    fireEvent.click(within(pikachu).getByRole('button', { name: 'Agregar al carro' }))
    fireEvent.click(screen.getByRole('button', { name: 'Sumar Pikachu' }))
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar pedido' }))
    expect(await screen.findByRole('heading', { name: 'Mi cuenta' })).toBeInTheDocument()
    expect(findCall(fetchMock, 'POST', '/orders').body).toEqual({ items: [{ id: 'pikachu', quantity: 2 }] })
    expect(JSON.parse(localStorage.getItem('pokestore-cart'))).toEqual([])
    expect(await screen.findByText('Pedido #ABCDEF')).toBeInTheDocument()
  })

  test('si el pedido falla muestra el error y conserva el carrito', async () => {
    storeSession()
    mockApi({
      'GET /cards': cartas,
      'POST /orders': { status: 400, body: { error: 'Una de las cartas del pedido ya no está disponible.' } }
    })
    openPage('/cartas')
    const pikachu = (await screen.findByRole('heading', { name: 'Pikachu' })).closest('article')
    fireEvent.click(within(pikachu).getByRole('button', { name: 'Agregar al carro' }))
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar pedido' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Una de las cartas del pedido ya no está disponible.')
    expect(JSON.parse(localStorage.getItem('pokestore-cart'))).toEqual([{ id: 'pikachu', quantity: 1 }])
  })
})

describe('Panel de administración', () => {
  test('valida el formulario de cartas antes de enviarlo', async () => {
    storeSession(admin)
    const fetchMock = mockApi({ 'GET /admin/users': [], 'GET /admin/orders': [] })
    openPage('/admin')
    await screen.findByText('0 cartas · 0 usuarios · 0 pedidos')
    fill('Precio (CLP)', '12.5')
    fill('URL de imagen (opcional)', 'pikachu.png')
    fireEvent.click(screen.getByRole('button', { name: 'Agregar carta' }))
    expect(screen.getByText('Escribe un nombre.')).toBeInTheDocument()
    expect(screen.getByText(/número entero mayor a 0/)).toBeInTheDocument()
    expect(screen.getByText(/La imagen debe ser una URL/)).toBeInTheDocument()
    expect(findCall(fetchMock, 'POST', '/admin/cards')).toBeUndefined()
  })

  test('un cliente no puede ver el panel', () => {
    storeSession()
    mockApi({ 'GET /orders/mine': [] })
    openPage('/admin')
    expect(screen.queryByRole('heading', { name: 'Panel de administración' })).not.toBeInTheDocument()
  })
})
