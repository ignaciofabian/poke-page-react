import { afterEach, describe, expect, test, vi } from 'vitest'
import {
  authenticateUser,
  createOrder,
  getUsers,
  request,
  setUnauthorizedHandler
} from '../services/userService'
import { findCall, mockApi } from './api'

describe('Servicio de comunicación con el backend', () => {
  afterEach(() => setUnauthorizedHandler(null))

  test('envía el token en la cabecera Authorization y el cuerpo como JSON', async () => {
    const fetchMock = mockApi({ 'PATCH /auth/perfil': { nombre: 'Ash' } })
    await request('/auth/perfil', { token: 'abc', method: 'PATCH', body: { nombre: 'Ash' } })
    const call = findCall(fetchMock, 'PATCH', '/auth/perfil')
    expect(call.headers).toEqual({ Authorization: 'Bearer abc', 'Content-Type': 'application/json' })
    expect(call.body).toEqual({ nombre: 'Ash' })
  })

  test('las rutas públicas no envían token', async () => {
    const fetchMock = mockApi()
    await request('/cards')
    expect(findCall(fetchMock, 'GET', '/cards').headers).toEqual({})
  })

  test('el inicio de sesión limpia el correo y adapta la respuesta', async () => {
    const fetchMock = mockApi({
      'POST /auth/iniciar-sesion': { email: 'ash@pokestore.cl', nombre: 'Ash', rol: 'user', token: 't' }
    })
    const account = await authenticateUser('  ash@pokestore.cl ', '123456')
    expect(account).toEqual({ email: 'ash@pokestore.cl', name: 'Ash', rol: 'user', token: 't' })
    expect(findCall(fetchMock, 'POST', '/auth/iniciar-sesion').body).toEqual({
      email: 'ash@pokestore.cl',
      password: '123456'
    })
  })

  test('lanza el mensaje de error del backend junto al código HTTP', async () => {
    mockApi({ 'POST /auth/registro': { status: 409, body: { error: 'El correo ya está registrado.' } } })
    await expect(request('/auth/registro', { method: 'POST', body: {} })).rejects.toMatchObject({
      message: 'El correo ya está registrado.',
      status: 409
    })
  })

  test('usa un mensaje genérico si la respuesta no trae JSON', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 502, json: () => Promise.reject(new Error()) })))
    await expect(request('/cards')).rejects.toMatchObject({ message: 'No se pudo completar la operación.', status: 502 })
  })

  test('informa cuando no hay conexión con el servidor', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))))
    await expect(request('/cards')).rejects.toMatchObject({
      message: 'No se pudo conectar con el servidor. Intenta de nuevo en unos segundos.',
      status: 0
    })
  })

  test('un 401 con token cierra la sesión; el 401 del login no', async () => {
    const handler = vi.fn()
    setUnauthorizedHandler(handler)
    mockApi({
      'GET /orders/mine': { status: 401, body: { error: 'Inicia sesión nuevamente.' } },
      'POST /auth/iniciar-sesion': { status: 401, body: { error: 'Credenciales inválidas.' } }
    })
    await expect(authenticateUser('ash@pokestore.cl', 'mala')).rejects.toMatchObject({ status: 401 })
    expect(handler).not.toHaveBeenCalled()
    await expect(request('/orders/mine', { token: 'vencido' })).rejects.toMatchObject({ status: 401 })
    expect(handler).toHaveBeenCalledTimes(1)
  })

  test('el pedido solo envía id y cantidad (el total lo calcula el backend)', async () => {
    const fetchMock = mockApi({ 'POST /orders': { status: 201, body: { _id: '1', total: 30000 } } })
    const cart = [{ id: 'pikachu', quantity: 2, product: { price: 1 } }]
    await createOrder('t', cart)
    expect(findCall(fetchMock, 'POST', '/orders').body).toEqual({ items: [{ id: 'pikachu', quantity: 2 }] })
  })

  test('adapta la lista de usuarios del panel de administración', async () => {
    mockApi({
      'GET /admin/users': [{ email: 'a@b.cl', nombre: 'Ana', blocked: true, rol: 'user', password: 'x' }]
    })
    expect(await getUsers('t')).toEqual([{ email: 'a@b.cl', name: 'Ana', blocked: true, rol: 'user' }])
  })
})
