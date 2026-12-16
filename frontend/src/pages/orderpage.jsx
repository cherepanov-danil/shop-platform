import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { fetchOrder, cancelOrder } from '../api.js'
import { formatPrice } from '../utils/format.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

const dateFormat = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long', timeStyle: 'short' })

function OrderPage() {
  useDocumentTitle('Заказ')
  const { orderId } = useParams()
  const location = useLocation()
  const [result, setResult] = useState({ orderId: null, order: null, error: null })
  
  // Состояния для отмены
  const [isCancelling, setIsCancelling] = useState(false)
  const [cancelError, setCancelError] = useState(null)

  useEffect(() => {
    let ignore = false
    fetchOrder(orderId)
      .then((order) => {
        if (!ignore) setResult({ orderId, order, error: null })
      })
      .catch((error) => {
        if (!ignore) setResult({ orderId, order: null, error })
      })
    return () => { ignore = true }
  }, [orderId])

  async function handleCancel() {
    if (!window.confirm('Вы уверены, что хотите отменить заказ?')) return;
    
    setIsCancelling(true)
    setCancelError(null)
    try {
      const updatedOrder = await cancelOrder(orderId)
      // Обновляем данные заказа на странице
      setResult({ orderId, order: updatedOrder, error: null })
    } catch (error) {
      setCancelError(error.message)
    } finally {
      setIsCancelling(false)
    }
  }

  if (result.orderId !== orderId) {
    return <p className="empty">Загрузка…</p>
  }
  if (result.error) {
    return (
      <section className="details narrow">
        <h2>{result.error.status === 404 ? 'Заказ не найден' : 'Ошибка загрузки'}</h2>
        <Link to="/orders">← Мои заказы</Link>
      </section>
    )
  }

  const order = result.order
  
  // Проверка: можно ли отменить (зависит от того, как статус называется в твоей модели, обычно 'new')
  const canCancel = order.status === 'new' || order.status_display === 'Новый'

  return (
    <section className="details narrow">
      {location.state?.justPlaced && (
        <p className="success">Спасибо, {order.full_name}! Заказ оформлен.</p>
      )}
      
      <h2>Заказ №{order.id}</h2>
      <p>
        {dateFormat.format(new Date(order.created_at))} · <b>{order.status_display}</b>
      </p>
      <p>
        {order.full_name}, {order.phone}, {order.address}
      </p>
      
      <table className="order-items">
        <tbody>
          {order.items.map((item) => (
            <tr key={item.product_id}>
              <td>{item.title}</td>
              <td>{item.quantity} шт.</td>
              <td>{formatPrice(item.price * item.quantity)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      
      <p className="cart-total">Итого: {formatPrice(order.total_price)}</p>
      
      {cancelError && <p className="error">{cancelError}</p>}
      
      <div className="cart-actions" style={{ display: 'flex', gap: '16px', alignItems: 'center', marginTop: '16px' }}>
        <Link to="/orders">← Мои заказы</Link>
        
        {canCancel && (
          <button 
            type="button" 
            className="secondary" 
            onClick={handleCancel} 
            disabled={isCancelling}
            style={{ color: '#cf222e', borderColor: '#cf222e' }}
          >
            {isCancelling ? 'Отмена…' : 'Отменить заказ'}
          </button>
        )}
      </div>
    </section>
  )
}

export default OrderPage