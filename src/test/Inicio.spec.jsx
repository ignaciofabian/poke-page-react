import { requestInterceptor } from "jsdom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { Inicio as PaginaInicio } from '../pages/Inicio'
import { Catalog as Catalogo } from '../components/Catalog'

const cartas = [
  { id: 'pikachu', type: 'electrico', name: 'Pikachu', price: 15000, image: '' },
  { id: 'bulbasaur', type: 'planta', name: 'Bulbasaur', price: 9000, image: '' }
]

describe("Inicio", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("muestra la página de inicio con contacto y acceso al catálogo", () => {
    const Inicio = requestInterceptor("../src/pages/Inicio.jsx");
    expect(Inicio).toBeDefined(); // Ejemplo de prueba simple
    render(<MemoryRouter><PaginaInicio /></MemoryRouter>)
    expect(screen.getByRole('heading', { name: 'Contacto' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver todas las cartas' })).toHaveAttribute('href', '/cartas')
  });

  it("muestra cartas destacadas y excluye las que no son destacadas", async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve(cartas) })))
    const Catalog = requestInterceptor("../src/components/Catalog.jsx");
    expect(Catalog).toBeDefined(); // Ejemplo de prueba simple
    render(<MemoryRouter><Catalogo featured /></MemoryRouter>)
    expect(screen.getByRole('heading', { name: 'Cartas destacadas' })).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Pikachu' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Bulbasaur' })).not.toBeInTheDocument()
  });
});
