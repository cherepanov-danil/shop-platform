import { useEffect, useState } from 'react'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'
import { fetchManagerOrders, changeOrderStatus } from '../../api.js'
import { formatPrice } from '../../utils/format.js'

const STATUS_LABELS = {
  new: 'Новый',
  confirmed: 'Подтверждён',
  shipped: 'Отправлен',
  done: 'Выполнен',
  cancelled: 'Отменён',
}

const ACTION_LABELS = {
  confirmed: 'Подтвердить',
  shipped: 'Отправить',
  done: 'Завершить',
  cancelled: 'Отменить',
}

const dateFormat = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'short', timeStyle: 'short' })

function ManagerOrdersPage() {
  useDocumentTitle('Заказы — персонал')
  const [orders, setOrders] = useState(null)
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [actionError, setActionError] = useState(null)
  const [busyId, setBusyId] = useState(null)

  useEffect(() => {
    let ignore = false
    setLoading(true)
    setError(null)
    fetchManagerOrders({ status: statusFilter || undefined })
      .then((data) => {
        if (!ignore) {
          setOrders(data)
          setLoading(false)
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err.message)
          setLoading(false)
        }
      })
    return () => {
      ignore = true
    }
  }, [statusFilter])

  async function handleChangeStatus(order, newStatus) {
    setBusyId(order.id)
    setActionError(null)
    try {
      const updated = await changeOrderStatus(order.id, newStatus)
      setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)))
    } catch (err) {
      setActionError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  if (loading) return <p className="empty">Загрузка заказов…</p>
  if (error) return <p className="error">Не удалось загрузить заказы: {error}</p>

  return (
    <section className="details">
      <h2>Заказы</h2>
      <div className="filters" style={{ marginBottom: 16 }}>
        <label className="visually-hidden" htmlFor="manager-orders-status">
          Статус
        </label>
        <select
          id="manager-orders-status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">Все статусы</option>
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      {actionError && <p className="error">{actionError}</p>}
      {orders.length === 0 ? (
        <p className="empty">Заказов нет.</p>
      ) : (
        <div className="table-wrap">
          <table className="order-items">
            <thead>
              <tr>
                <th>№</th>
                <th>Дата</th>
                <th>Покупатель</th>
                <th>Статус</th>
                <th>Сумма</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>{order.id}</td>
                  <td>{dateFormat.format(new Date(order.created_at))}</td>
                  <td>{order.full_name}</td>
                  <td>{order.status_display}</td>
                  <td>{formatPrice(order.total_price)}</td>
                  <td>
                    {order.allowed_transitions?.map((next) => (
                      <button
                        key={next}
                        type="button"
                        className="secondary"
                        style={{ marginRight: 8 }}
                        disabled={busyId === order.id}
                        onClick={() => handleChangeStatus(order, next)}
                      >
                        {ACTION_LABELS[next] || next}
                      </button>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default ManagerOrdersPage