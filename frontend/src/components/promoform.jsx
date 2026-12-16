import { useState } from 'react'
import { formatPrice } from '../utils/format.js'

function PromoForm({ appliedPromo, discount, onApply, onRemove }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState(null)

  function handleApply() {
    const err = onApply(code)
    if (err) {
      setError(err)
    } else {
      setError(null)
      setCode('')
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault() // Останавливаем отправку внешней формы
      handleApply()
    }
  }

  if (appliedPromo) {
    return (
      <div className="promo applied">
        <span>
          Промокод {appliedPromo.code}: −{appliedPromo.discountPercent}% (−
          {formatPrice(discount)})
        </span>
        <button type="button" className="secondary" onClick={onRemove}>
          Убрать
        </button>
      </div>
    )
  }

  return (
    <div className="promo">
      <input
        type="text"
        placeholder="Промокод"
        value={code}
        onChange={(e) => {
          setCode(e.target.value)
          setError(null)
        }}
        onKeyDown={handleKeyDown}
      />
      <button type="button" onClick={handleApply}>
        Применить
      </button>
      {error && <p className="error">{error}</p>}
    </div>
  )
}

export default PromoForm