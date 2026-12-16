import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import CatalogStatus from '../components/CatalogStatus.jsx'
import CheckoutForm from '../components/CheckoutForm.jsx'
import { createOrder } from '../api.js'
import { useCart } from '../context/CartContext.js'
import { useCatalog } from '../context/CatalogContext.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

function CheckoutPage() {
  useDocumentTitle('Оформление заказа')
  // Берем данные из корзины (finalTotal - со скидкой для отображения, но на сервер уйдет без промокода)
  const { lines, finalTotal, discount, appliedPromo, clearCart, applyPromo, removePromo } = useCart()
  const { status } = useCatalog()
  const navigate = useNavigate()
  
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [placedOrderId, setPlacedOrderId] = useState(null)

  async function placeOrder(customer) {
    setIsSubmitting(true)
    setSubmitError(null)
    try {
      const order = await createOrder({
        full_name: customer.name,
        phone: customer.phone,
        address: customer.delivery === 'courier' ? customer.address : 'Самовывоз',
        comment: customer.comment,
        items: lines.map((line) => ({
          product_id: line.productId,
          quantity: line.quantity,
        })),
        // ВНИМАНИЕ: Django не знает про промокоды, он посчитает сумму сам.
      })
      setPlacedOrderId(order.id)
      clearCart() // Очищаем корзину и промокод
    } catch (error) {
      setSubmitError(error.message)
      setIsSubmitting(false)
    }
  }

  if (placedOrderId !== null) {
    return <Navigate to={`/orders/${placedOrderId}`} replace state={{ justPlaced: true }} />
  }
  if (status !== 'success') {
    return <CatalogStatus />
  }
  if (lines.length === 0) {
    return <Navigate to="/cart" replace />
  }

  return (
    <div className="narrow">
      <CheckoutForm
        total={finalTotal}
        isSubmitting={isSubmitting}
        submitError={submitError}
        appliedPromo={appliedPromo}
        discount={discount}
        onSubmit={placeOrder}
        onCancel={() => navigate('/cart')}
        onApplyPromo={applyPromo}
        onRemovePromo={removePromo}
      />
    </div>
  )
}

export default CheckoutPage