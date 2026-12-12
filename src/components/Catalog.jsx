import { useSearchParams } from 'react-router'
import { ProductCard } from './ProductCard'
import { useEffect, useState } from 'react'
import { getCards } from '../services/userService'

const categories = [
  { type: 'todos', name: '⭐ Todas' },
  { type: 'fuego', name: '🔥 Fuego' },
  { type: 'agua', name: '💧 Agua' },
  { type: 'planta', name: '🌿 Planta' },
  { type: 'electrico', name: '⚡ Eléctrico' },
  { type: 'psiquico', name: '🔮 Psíquico' },
  { type: 'normal', name: '⚪ Normal' },
  { type: 'lucha', name: '🥊 Lucha' }
]

export function Catalog({ featured = false, addItem }) {
  const [params, setParams] = useSearchParams()
  const type = params.get('tipo') || 'todos'
  const query = params.get('q') || ''
  const hasFilters = query.trim() !== '' || type !== 'todos'
  const featuredIds = [
    'venusaur',
    'dragonite',
    'charizard',
    'pikachu',
    'mewtwo',
    'blastoise',
    'raichu'
  ]
  const [cards, setCards] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // cartas desde el backend (GET /api/v1/cards, publico, sin token)
  // el filtro por tipo y la busqueda se hacen aqui en el front
  useEffect(() => {
    getCards()
      .then((data) => setCards(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  // revisar el nombre y la categoria antes de mostrar la carta
  const visible = cards.filter((product) => {
    if (featured && !hasFilters && !featuredIds.includes(product.id)) {
      return false
    }
    if (type !== 'todos' && product.type !== type) {
      return false
    }
    return product.name.toLowerCase().includes(query.trim().toLowerCase())
  })

  function changeSearch(value) {
    setParams({ tipo: type, q: value }, { replace: true })
  }

  function changeCategory(value) {
    setParams({ tipo: value, q: query })
  }

  function search(event) {
    event.preventDefault()
  }

  // destacadas: carrusel horizontal (grilla-productos).
  // catalogo completo: grilla responsiva de Bootstrap, de 1 a 4 columnas segun el ancho
  const carousel = featured && !hasFilters
  const title = carousel ? 'Cartas destacadas' : 'Catálogo de cartas'

  let statusText = `${visible.length} cartas encontradas`
  if (loading) statusText = 'Cargando cartas…'
  if (error) statusText = error

  return (
    <>
      <section className="categorias">
        <h2>Categorías</h2>
        <div className="lista-categorias">
          {categories.map((category) => (
            <button
              key={category.type}
              aria-pressed={type === category.type}
              onClick={() => changeCategory(category.type)}
            >
              {category.name}
            </button>
          ))}
        </div>
      </section>
      <main className="catalogo">
        <section className="seccion-cartas">
          <form className="buscador" onSubmit={search}>
            <input
              type="search"
              aria-label="Buscar carta Pokémon"
              placeholder="Buscar carta Pokémon..."
              value={query}
              onChange={(event) => changeSearch(event.target.value)}
            />
            <button type="submit">Buscar</button>
          </form>
          <h2>{title}</h2>
          <p role="status">{statusText}</p>
          {carousel ? (
            <div className="grilla-productos">
              {visible.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  addItem={addItem}
                />
              ))}
            </div>
          ) : (
            <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-4 g-4 pagina-cartas-bs">
              {visible.map((product) => (
                <div className="col" key={product.id}>
                  <ProductCard product={product} addItem={addItem} />
                </div>
              ))}
            </div>
          )}
          {!loading && !error && visible.length === 0 && (
            <p>No encontramos cartas. Busca otro nombre o categoría.</p>
          )}
        </section>
      </main>
    </>
  )
}
