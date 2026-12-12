import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { Inicio } from '../pages/Inicio'
import { Catalog } from '../components/Catalog'
import { cartas, mockApi } from './api'

describe('Inicio', () => {
  it('muestra la página de inicio con contacto y acceso al catálogo', () => {
    render(<MemoryRouter><Inicio /></MemoryRouter>)
    expect(screen.getByRole('heading', { name: 'Contacto' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver todas las cartas' })).toHaveAttribute('href', '/cartas')
  })

  it('muestra cartas destacadas y excluye las que no son destacadas', async () => {
    mockApi({ 'GET /cards': cartas })
    render(<MemoryRouter><Catalog featured /></MemoryRouter>)
    expect(screen.getByRole('heading', { name: 'Cartas destacadas' })).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Pikachu' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Bulbasaur' })).not.toBeInTheDocument()
  })

  it('el catálogo completo muestra todas las cartas y su cantidad', async () => {
    mockApi({ 'GET /cards': cartas })
    render(<MemoryRouter><Catalog /></MemoryRouter>)
    expect(screen.getByText('Cargando cartas…')).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Bulbasaur' })).toBeInTheDocument()
    expect(screen.getByText(/2 cartas encontradas/)).toBeInTheDocument()
  })

  it('avisa si no se pudo cargar el catálogo', async () => {
    mockApi({ 'GET /cards': { status: 500, body: { error: 'Error interno del servidor.' } } })
    render(<MemoryRouter><Catalog /></MemoryRouter>)
    expect(await screen.findByText(/Error interno del servidor|No se pudo/)).toBeInTheDocument()
  })
})
