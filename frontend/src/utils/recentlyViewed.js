const KEY = 'recently-viewed'

export function loadRecentlyViewed() {
  try {
    const saved = localStorage.getItem(KEY)
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

export function saveRecentlyViewed(productId) {
  const current = loadRecentlyViewed()
  // Ставим текущий товар в начало, убираем дубликаты и оставляем только 4
  const next = [productId, ...current.filter(id => id !== productId)].slice(0, 4)
  localStorage.setItem(KEY, JSON.stringify(next))
}