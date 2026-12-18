// src/context/CartProvider.jsx
import { useEffect, useRef, useState } from 'react'
import * as api from '../api.js'
import { loadCart, saveCart } from '../storage/cart.js'
import { loadPromo, savePromo } from '../storage/promo.js'
import { CartContext } from './CartContext.js'
import { useCatalog } from './CatalogContext.js'

const MAX_QTY = 5

function CartProvider({ children }) {
  const { products } = useCatalog()
  const [cartItems, setCartItems] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [appliedPromo, setAppliedPromo] = useState(null)
  const [promoError, setPromoError] = useState(null)

  const promoRef = useRef(null)
  useEffect(() => {
    promoRef.current = appliedPromo
  }, [appliedPromo])

  // Загрузка корзины и промокода при старте
  useEffect(() => {
    Promise.all([loadCart(), loadPromo()]).then(([items, promo]) => {
      setCartItems(items)
      setAppliedPromo(promo)
      setLoaded(true)
    })
  }, [])

  // Сохранение корзины
  useEffect(() => {
    if (loaded) saveCart(cartItems)
  }, [cartItems, loaded])

  // Сохранение промокода
  useEffect(() => {
    if (loaded) savePromo(appliedPromo)
  }, [appliedPromo, loaded])

  const lines = cartItems
    .map((item) => ({
      ...item,
      product: products.find((product) => product.id === item.productId),
    }))
    .filter((line) => line.product !== undefined)

  const count = lines.reduce((sum, line) => sum + line.quantity, 0)
  const total = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0)

  // Перепроверка промокода при изменении корзины (правило модуля: не на ноутбуки)
  useEffect(() => {
    if (!loaded) return
    if (!promoRef.current) return
    if (cartItems.length === 0) {
      setAppliedPromo(null)
      setPromoError(null)
      return
    }
    if (lines.length === 0) return // товары ещё грузятся
    let ignore = false
    const items = lines.map((line) => ({
      product_id: line.productId,
      quantity: line.quantity,
    }))
    api
      .checkPromo(promoRef.current.code, items)
      .then((data) => {
        if (!ignore) {
          setAppliedPromo({
            code: data.code,
            discount_percent: data.discount_percent,
          })
          setPromoError(null)
        }
      })
      .catch((err) => {
        if (!ignore) {
          setAppliedPromo(null)
          setPromoError(err.message)
        }
      })
    return () => {
      ignore = true
    }
  }, [cartItems, products, loaded])

  const discount = appliedPromo
    ? Math.round((total * appliedPromo.discount_percent) / 100)
    : 0
  const finalTotal = total - discount

  function getQuantity(productId) {
    const item = cartItems.find((item) => item.productId === productId)
    return item ? item.quantity : 0
  }

  function addToCart(productId) {
    const product = products.find((p) => p.id === productId)
    if (!product) return
    const maxQty = Math.min(product.stock, MAX_QTY)
    setCartItems((prev) => {
      const existing = prev.find((item) => item.productId === productId)
      if (existing) {
        const nextQty = Math.min(existing.quantity + 1, maxQty)
        return prev.map((item) =>
          item.productId === productId ? { ...item, quantity: nextQty } : item,
        )
      }
      if (maxQty <= 0) return prev
      return [...prev, { productId, quantity: 1 }]
    })
  }

  function changeQuantity(productId, delta) {
    const product = products.find((p) => p.id === productId)
    if (!product) return
    const maxQty = Math.min(product.stock, MAX_QTY)
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId) return item
          const next = Math.max(0, Math.min(item.quantity + delta, maxQty))
          return { ...item, quantity: next }
        })
        .filter((item) => item.quantity > 0),
    )
  }

  function removeFromCart(productId) {
    setCartItems((prev) => prev.filter((item) => item.productId !== productId))
  }

  function clearCart() {
    setCartItems([])
    setAppliedPromo(null)
    setPromoError(null)
  }

  async function applyPromo(code) {
    if (lines.length === 0) return 'Корзина пуста'
    const items = lines.map((line) => ({
      product_id: line.productId,
      quantity: line.quantity,
    }))
    try {
      const data = await api.checkPromo(code, items)
      setAppliedPromo({
        code: data.code,
        discount_percent: data.discount_percent,
      })
      setPromoError(null)
      return null
    } catch (err) {
      setAppliedPromo(null)
      setPromoError(err.message)
      return err.message
    }
  }

  function removePromo() {
    setAppliedPromo(null)
    setPromoError(null)
  }

  const value = {
    lines,
    count,
    total,
    discount,
    finalTotal,
    appliedPromo,
    promoError,
    maxQuantity: MAX_QTY,
    getQuantity,
    addToCart,
    changeQuantity,
    removeFromCart,
    clearCart,
    applyPromo,
    removePromo,
  }
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export default CartProvider