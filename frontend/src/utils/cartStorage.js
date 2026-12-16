const CART_KEY = 'technomarket-cart'
const PROMO_KEY = 'technomarket-promo'

export function loadCart() {
  try {
    const saved = localStorage.getItem(CART_KEY)
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

export function saveCart(cartItems) {
  localStorage.setItem(CART_KEY, JSON.stringify(cartItems))
}

export function loadPromo() {
  try {
    const saved = localStorage.getItem(PROMO_KEY)
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
}

export function savePromo(promo) {
  if (promo === null) {
    localStorage.removeItem(PROMO_KEY)
  } else {
    localStorage.setItem(PROMO_KEY, JSON.stringify(promo))
  }
}