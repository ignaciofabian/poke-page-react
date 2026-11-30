import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router'
import { money } from '../utils/money'
import { ProductCard } from '../components/ProductCard'
import { API_URL } from '../config'
export function Productos({ addItem }) {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [products, setProducts] = useState([])

  // primero la carta (GET /api/v1/cards/:id) y luego todas para los relacionados
  // si la carta no existe el backend responde 404 con { error }, que igual se
  // guarda en product; App.jsx usa key={location.pathname}, asi que al cambiar
  // de carta el componente se vuelve a montar y este efecto se ejecuta de nuevo
  useEffect(() => {
    async function fetchData() {
      const cards = await fetch(`${API_URL}/api/v1/cards/${id}`)
      const data = await cards.json()
      console.log(data)
      setProduct(data)
      const allCards = await fetch(`${API_URL}/api/v1/cards`)
      setProducts(await allCards.json())
    }

    fetchData()
  }, [])
  const [quantity, setQuantity] = useState(1)
  if (!product)
    return (
      <>
        <main className="catalogo">
          <h1>Carta no encontrada</h1>
          <Link to="/cartas">Volver al catálogo</Link>
        </main>
      </>
    )
  return (
    <>
      <main className="catalogo">
        <nav className="breadcrumb" aria-label="Ruta de navegación">
          <Link to="/">Inicio</Link> ›{' '}
          <Link to={`/cartas?tipo=${product.type}`}>{product.type}</Link> ›{' '}
          <span>{product.name}</span>
        </nav>
        <section className="detalle-producto">
          <div className="producto-galeria">
            <div className="card-img producto-img-principal">
              <img src={product.image} alt={product.name} />
            </div>
          </div>
          <div className="producto-info">
            <h1>{product.name}</h1>
            <p className="card-price">{money(product.price)}</p>
            <p>Carta Pokémon de tipo {product.type} para tu colección.</p>
            <div className="qty-row">
              <button
                aria-label="Restar cantidad"
                disabled={quantity === 1}
                onClick={() => setQuantity(quantity - 1)}
              >
                −
              </button>
              <span>{quantity}</span>
              <button
                aria-label="Sumar cantidad"
                onClick={() => setQuantity(quantity + 1)}
              >
                +
              </button>
            </div>
            <button
              className="btn-comprar"
              onClick={() => addItem(product.id, quantity)}
            >
              Añadir al carrito
            </button>
          </div>
        </section>
        <section className="productos-relacionados">
          <h2>Productos relacionados</h2>
          <div className="grilla-productos">
            {products
              .filter((item) => item.type === product.type && item.id !== id)
              .slice(0, 4)
              .map((item) => (
                <ProductCard key={item.id} product={item} addItem={addItem} />
              ))}
          </div>
        </section>
      </main>
    </>
  )
}
