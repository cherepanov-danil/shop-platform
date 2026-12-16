import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { fetchProduct } from '../api.js'
import { useCart } from '../context/CartContext.js'
import { formatPrice } from '../utils/format.js'
import { saveRecentlyViewed } from '../utils/recentlyViewed.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { filtersToSearchParams } from '../utils/catalog.js'

function ProductPage() {
  const { productId } = useParams()
  const { getQuantity, addToCart } = useCart()
  const [result, setResult] = useState({ productId: null, product: null, error: null })

  useEffect(() => {
    let ignore = false
    fetchProduct(productId)
      .then((product) => {
        if (!ignore) setResult({ productId, product, error: null })
      })
      .catch((error) => {
        if (!ignore) setResult({ productId, product: null, error })
      })
    return () => { ignore = true }
  }, [productId])

  const product = result.product
  useDocumentTitle(product ? product.title : 'Загрузка...')

  useEffect(() => {
    if (product) {
      saveRecentlyViewed(product.id)
    }
  }, [product])

  if (result.productId !== productId) {
    return <p className="empty">Загрузка…</p>
  }
  
  if (result.error) {
    return (
      <section className="details">
        <h2>{result.error.status === 404 ? 'Товар не найден' : 'Ошибка загрузки'}</h2>
        {result.error.status !== 404 && <p className="error">{result.error.message}</p>}
        <Link to="/">← Вернуться в каталог</Link>
      </section>
    )
  }

  const inCart = getQuantity(product.id)
  const available = product.stock - inCart
  const categoryLink = `/?${new URLSearchParams(filtersToSearchParams({ category: product.category })).toString()}`
  
  return (
    <section className="details">
      <Link to="/">← Каталог</Link>
      <img className="product-image" src={product.image ?? '/no-image.svg'} alt={product.title} />
      
      <nav className="breadcrumbs" style={{ marginTop: '16px' }}>
        <Link to="/">Каталог</Link>
        <span> / </span>
        <Link to={categoryLink}>{product.category}</Link>
        <span> / </span>
        <span>{product.title}</span>
      </nav>
      
      <h2>{product.title}</h2>
      <p>{product.description}</p>
      <p className="card-price">{formatPrice(product.price)}</p>
      {product.stock > 0 ? (
        <p className="card-stock">Осталось: {available} шт.</p>
      ) : (
        <p className="card-stock out">Нет в наличии</p>
      )}
      <button
        type="button"
        disabled={available <= 0}
        onClick={() => addToCart(product.id)}
      >
        В корзину
      </button>
      {inCart > 0 && (
        <p className="card-incart">
          В корзине: {inCart}. <Link to="/cart">Перейти в корзину</Link>
        </p>
      )}
    </section>
  )
}

export default ProductPage