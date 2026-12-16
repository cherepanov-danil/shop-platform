export const PROMO_CODES = {
  STUDENT10: 10,
}

export function findPromo(code) {
  const normalized = code.trim().toUpperCase()
  if (!normalized) return null
  const discountPercent = PROMO_CODES[normalized]
  if (!discountPercent) return null
  return { code: normalized, discountPercent }
}

export function calcDiscount(total, promo) {
  if (!promo) return 0
  return Math.round((total * promo.discountPercent) / 100)
}