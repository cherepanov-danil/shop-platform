// src/context/CartProvider.jsx
import { useEffect, useRef, useState } from 'react'
import * as api from '../api.js'
import { loadCart, saveCart } from '../storage/cart.js'
import { loadPromo, savePromo } from '../storage/promo.js'
import { CartContext } from './CartContext.js'

const MAX_QTY = 5

function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([])
  const [cartProducts, setCartProducts] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [appliedPromo, setAppliedPromo] = useState(null)
  const [promoError, setPromoError] = useState(null)

  const promoRef = useRef(null)
  useEffect(() => {
    promoRef.current = appliedPromo
  }, [appliedPromo])

  useEffect(() => {
    Promise.all([loadCart(), loadPromo()]).then(([items, promo]) => {
      setCartItems(items)
      setAppliedPromo(promo)
      setLoaded(true)
    })
  }, [])

  useEffect(() => {
    if (loaded) saveCart(cartItems)
  }, [cartItems, loaded])

  useEffect(() => {
    if (loaded) savePromo(appliedPromo)
  }, [appliedPromo, loaded])

  // Подгружаем товары для корзины по id (могут быть не загружены в текущую страницу каталога)
  useEffect(() => {
    if (!loaded) return
    if (cartItems.length === 0) {
      setCartProducts([])
      return
    }
    let ignore = false
    const ids = cartItems.map((item) => item.productId)
    api.fetchProductsByIds(ids)
      .then((data) => {
        if (!ignore) setCartProducts(data)
      })
      .catch(() => {
        // если не получилось — останутся старые данные
      })
    return () => { ignore = true }
  }, [cartItems, loaded])

  const lines = cartItems
    .map((item) => ({
      ...item,
      product: cartProducts.find((product) => product.id === item.productId),
    }))
    .filter((line) => line.product !== undefined)

  const count = lines.reduce((sum, line) => sum + line.quantity, 0)
  const total = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0)

  // Перепроверка промокода при изменении корзины
  useEffect(() => {
    if (!loaded) return
    if (!promoRef.current) return
    if (cartItems.length === 0) {
      setAppliedPromo(null)
      setPromoError(null)
      return
    }
    if (lines.length === 0) return
    let ignore = false
    const items = lines.map((line) => ({
      product_id: line.productId,
      quantity: line.quantity,
    }))
    api.checkPromo(promoRef.current.code, items)
      .then((data) => {
        if (!ignore) {
          setAppliedPromo({ code: data.code, discount_percent: data.discount_percent })
          setPromoError(null)
        }
      })
      .catch((err) => {
        if (!ignore) {
          setAppliedPromo(null)
          setPromoError(err.message)
        }
      })
    return () => { ignore = true }
  }, [cartItems, cartProducts, loaded])

  const discount = appliedPromo
    ? Math.round((total * appliedPromo.discount_percent) / 100)
    : 0
  const finalTotal = total - discount

  function getQuantity(productId) {
    const item = cartItems.find((item) => item.productId === productId)
    return item ? item.quantity : 0
  }

  function addToCart(product) {
    // product — объект из каталога или корзины
    if (!product) return
    const maxQty = Math.min(product.stock, MAX_QTY)
    if (maxQty <= 0) return
    setCartItems((prev) => {
      const existing = prev.find((item) => item.productId === product.id)
      if (existing) {
        const nextQty = Math.min(existing.quantity + 1, maxQty)
        return prev.map((item) =>
          item.productId === product.id ? { ...item, quantity: nextQty } : item,
        )
      }
      return [...prev, { productId: product.id, quantity: 1 }]
    })
  }

  function changeQuantity(productId, delta) {
    const product = cartProducts.find((p) => p.id === productId)
    const maxQty = product ? Math.min(product.stock, MAX_QTY) : MAX_QTY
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
      setAppliedPromo({ code: data.code, discount_percent: data.discount_percent })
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