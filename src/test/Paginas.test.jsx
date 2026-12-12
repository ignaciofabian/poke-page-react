import { describe, expect, test, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import App, { SESSION_KEY } from '../App'
import { cartas, findCall, makeToken, mockApi } from './api'

function openPage(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  )
}

const charmander = { id: 'charmander', type: 'electrico', name: 'Raichu', price: 12000, image: '/img/raichu.png' }

describe('Detalle de una carta', () => {
  test('muestra la carta, sus relacionadas y la agrega al carrito con la cantidad elegida', async () => {
    const fetchMock = mockApi({ 'GET /cards/pikachu': cartas[0], 'GET /cards': [...cartas, charmander] })
    openPage('/productos/pikachu')
    expect(screen.getByText('Cargando carta…')).toBeInTheDocument()
    expect(await screen.findByRole('heading', { level: 1, name: 'Pikachu' })).toBeInTheDocument()
    expect(findCall(fetchMock, 'GET', '/cards/pikachu')).toBeDefined()
    // relacionadas: mismo tipo y distinta carta
    expect(await screen.findByRole('heading', { name: 'Raichu' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Bulbasaur' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Sumar cantidad' }))
    fireEvent.click(screen.getByRole('button', { name: 'Añadir al carrito' }))
    expect(JSON.parse(localStorage.getItem('pokestore-cart'))).toEqual([{ id: 'pikachu', quantity: 2 }])
  })

  test('muestra "Carta no encontrada" cuando el backend responde 404', async () => {
    mockApi({ 'GET /cards/no-existe': { status: 404, body: { error: 'Carta no encontrada.' } } })
    openPage('/productos/no-existe')
    expect(await screen.findByRole('heading', { level: 1, name: 'Carta no encontrada' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Volver al catálogo' })).toHaveAttribute('href', '/cartas')
  })

  test('muestra el error si el backend falla', async () => {
    mockApi({ 'GET /cards/pikachu': { status: 500, body: { error: 'Error interno del servidor.' } } })
    openPage('/productos/pikachu')
    expect(await screen.findByRole('heading', { level: 1, name: 'No se pudo cargar la carta' })).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('Error interno del servidor.')
  })
})

describe('Newsletter', () => {
  test('valida el correo y lo guarda una sola vez', () => {
    openPage('/nosotros')
    const input = screen.getByLabelText('Correo electrónico')
    const boton = screen.getByRole('button', { name: 'Suscribirme' })
    fireEvent.click(boton)
    expect(screen.getByText('Escribe tu correo electrónico.')).toBeInTheDocument()
    expect(input).toHaveAttribute('aria-describedby', 'newsletter-error')
    fireEvent.change(input, { target: { value: 'ASH@pokestore.cl' } })
    expect(screen.queryByText('Escribe tu correo electrónico.')).not.toBeInTheDocument()
    fireEvent.click(boton)
    expect(screen.getByText('Gracias. Hemos registrado tu correo.')).toBeInTheDocument()
    fireEvent.change(input, { target: { value: 'ash@pokestore.cl' } })
    fireEvent.click(boton)
    expect(JSON.parse(localStorage.getItem('pokestore-newsletter'))).toEqual(['ash@pokestore.cl'])
  })
})

describe('Acciones del administrador', () => {
  function storeAdmin() {
    const session = { email: 'admin@pokestore.cl', name: 'Admin', rol: 'admin', token: makeToken({ rol: 'admin' }) }
    localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  }

  const usuarios = [
    { email: 'admin@pokestore.cl', nombre: 'Admin', blocked: false, rol: 'admin' },
    { email: 'ash@pokestore.cl', nombre: 'Ash', blocked: false, rol: 'user' }
  ]

  function seccion(nombre) {
    return screen.getByRole('heading', { name: nombre }).closest('section')
  }

  test('agrega una carta con el token del administrador', async () => {
    storeAdmin()
    const fetchMock = mockApi({
      'GET /cards': cartas,
      'GET /admin/users': usuarios,
      'GET /admin/orders': [],
      'POST /admin/cards': { status: 201, body: {} }
    })
    openPage('/admin')
    await screen.findByText('2 cartas · 2 usuarios · 0 pedidos')
    fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: ' Mew ' } })
    fireEvent.change(screen.getByLabelText('Tipo'), { target: { value: 'psiquico' } })
    fireEvent.change(screen.getByLabelText('Precio (CLP)'), { target: { value: '50000' } })
    fireEvent.click(screen.getByRole('button', { name: 'Agregar carta' }))
    expect(await screen.findByText('Carta agregada.')).toBeInTheDocument()
    const call = findCall(fetchMock, 'POST', '/admin/cards')
    expect(call.body).toEqual({ name: 'Mew', type: 'psiquico', price: 50000, image: '' })
    expect(call.headers.Authorization).toMatch(/^Bearer /)
  })

  test('edita una carta existente con PUT', async () => {
    storeAdmin()
    const fetchMock = mockApi({
      'GET /cards': cartas,
      'GET /admin/users': usuarios,
      'GET /admin/orders': [],
      'PUT /admin/cards/pikachu': {}
    })
    openPage('/admin')
    const cartasSeccion = await waitFor(() => {
      const s = seccion('🃏 Cartas')
      within(s).getByText('Pikachu')
      return s
    })
    const fila = within(cartasSeccion).getByText('Pikachu').closest('li')
    fireEvent.click(within(fila).getByRole('button', { name: 'Editar' }))
    expect(screen.getByLabelText('Precio (CLP)')).toHaveValue(15000)
    fireEvent.change(screen.getByLabelText('Precio (CLP)'), { target: { value: '16000' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))
    expect(await screen.findByText('Carta actualizada.')).toBeInTheDocument()
    expect(findCall(fetchMock, 'PUT', '/admin/cards/pikachu').body.price).toBe(16000)
  })

  test('bloquea a un usuario y no muestra acciones sobre su propia cuenta', async () => {
    storeAdmin()
    const fetchMock = mockApi({
      'GET /cards': [],
      'GET /admin/users': usuarios,
      'GET /admin/orders': [],
      'PATCH /admin/users/ash%40pokestore.cl': { email: 'ash@pokestore.cl', blocked: true }
    })
    openPage('/admin')
    const fila = (await screen.findByText('Ash')).closest('li')
    const filaAdmin = screen.getByText('Admin', { selector: 'strong' }).closest('li')
    expect(within(filaAdmin).queryByRole('button')).not.toBeInTheDocument()
    fireEvent.click(within(fila).getByRole('button', { name: 'Bloquear' }))
    await waitFor(() => expect(findCall(fetchMock, 'PATCH', '/admin/users/ash%40pokestore.cl')).toBeDefined())
    expect(findCall(fetchMock, 'PATCH', '/admin/users/ash%40pokestore.cl').body).toEqual({ blocked: true })
  })

  test('elimina una carta solo si se confirma', async () => {
    storeAdmin()
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true)
    const fetchMock = mockApi({
      'GET /cards': cartas,
      'GET /admin/users': [],
      'GET /admin/orders': [],
      'DELETE /admin/cards/bulbasaur': {}
    })
    openPage('/admin')
    await screen.findByText('2 cartas · 0 usuarios · 0 pedidos')
    const fila = within(seccion('🃏 Cartas')).getByText('Bulbasaur').closest('li')
    fireEvent.click(within(fila).getByRole('button', { name: 'Eliminar' }))
    expect(findCall(fetchMock, 'DELETE', '/admin/cards/bulbasaur')).toBeUndefined()
    fireEvent.click(within(fila).getByRole('button', { name: 'Eliminar' }))
    expect(await screen.findByText('Carta eliminada.')).toBeInTheDocument()
    expect(confirmar).toHaveBeenCalledWith('¿Eliminar la carta Bulbasaur?')
  })

  test('muestra el error del backend si una acción falla', async () => {
    storeAdmin()
    mockApi({
      'GET /cards': [],
      'GET /admin/users': { status: 403, body: { error: 'Acceso restringido.' } },
      'GET /admin/orders': []
    })
    openPage('/admin')
    expect(await screen.findByText('Acceso restringido.')).toBeInTheDocument()
  })
})
