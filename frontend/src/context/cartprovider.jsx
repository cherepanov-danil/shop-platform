import { useEffect, useState } from 'react'
import { loadCart, saveCart, loadPromo, savePromo } from '../utils/cartStorage.js'
import { findPromo, calcDiscount } from '../utils/promos.js'
import { CartContext } from './CartContext.js'
import { useCatalog } from './CatalogContext.js'

function CartProvider({ children }) {
  const { products } = useCatalog()
  const [cartItems, setCartItems] = useState(loadCart)
  const [appliedPromo, setAppliedPromo] = useState(loadPromo)

  useEffect(() => {
    saveCart(cartItems)
  }, [cartItems])

  useEffect(() => {
    savePromo(appliedPromo)
  }, [appliedPromo])

  const lines = cartItems
    .map((item) => ({
      ...item,
      product: products.find((product) => product.id === item.productId),
    }))
    .filter((line) => line.product !== undefined)

  const count = lines.reduce((sum, line) => sum + line.quantity, 0)
  const total = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0)
  
  const discount = calcDiscount(total, appliedPromo)
  const finalTotal = total - discount

  function getQuantity(productId) {
    const item = cartItems.find((item) => item.productId === productId)
    return item ? item.quantity : 0
  }

  function addToCart(productId) {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.productId === productId)
      if (existing) {
        return prev.map((item) =>
          item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item,
        )
      }
      return [...prev, { productId, quantity: 1 }]
    })
  }

  function changeQuantity(productId, delta) {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.productId === productId ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    )
  }

  function removeFromCart(productId) {
    setCartItems((prev) => prev.filter((item) => item.productId !== productId))
  }

  function clearCart() {
    setCartItems([])
    setAppliedPromo(null)
  }

  function applyPromo(code) {
    const found = findPromo(code)
    if (!found) return 'Промокод не найден'
    setAppliedPromo(found)
    return null
  }

  function removePromo() {
    setAppliedPromo(null)
  }

  const value = {
    lines,
    count,
    total,
    discount,
    finalTotal,
    appliedPromo,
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