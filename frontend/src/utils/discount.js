// Константа для бесплатной доставки из Пункта 3
export const FREE_DELIVERY_FROM = 10000

// Функция скидки для Пункта 4
export function calculateDiscount(code, total) {
  if (code.trim().toUpperCase() === 'STUDENT10') {
    return total * 0.1 // 10% скидка
  }
  return 0
}