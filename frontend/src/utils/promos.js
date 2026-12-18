export function calcDiscount(total, promo) {
  if (!promo) return 0
  return Math.round((total * promo.discount_percent) / 100)
}