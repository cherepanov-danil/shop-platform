import { useEffect } from 'react'
import { useCart } from '../context/CartContext.js'

export function useDocumentTitle(title) {
  const { count } = useCart()
  
  useEffect(() => {
    const prefix = count > 0 ? `(${count}) ` : ''
    document.title = `${prefix}${title} — ТехноМаркет`
  }, [title, count])
}