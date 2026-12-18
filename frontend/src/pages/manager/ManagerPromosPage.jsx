import { useEffect, useState } from 'react'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'
import { fetchManagerPromos, createPromo, updatePromo } from '../../api.js'
import { formatPrice } from '../../utils/format.js'

const emptyForm = { code: '', discount_percent: '', min_total: '0' }

function ManagerPromosPage() {
  useDocumentTitle('Промокоды — персонал')
  const [promos, setPromos] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [submitError, setSubmitError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [busyId, setBusyId] = useState(null)

  function loadPromos() {
    setLoading(true)
    setError(null)
    fetchManagerPromos()
      .then((data) => {
        setPromos(data)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }

  useEffect(() => {
    loadPromos()
  }, [])

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setIsSubmitting(true)
    setSubmitError(null)
    try {
      await createPromo({
        code: form.code,
        discount_percent: Number(form.discount_percent),
        min_total: form.min_total,
      })
      setForm(emptyForm)
      loadPromos()
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function toggleActive(promo) {
    setBusyId(promo.id)
    try {
      await updatePromo(promo.id, { is_active: !promo.is_active })
      loadPromos()
    } catch (err) {
      alert(err.message)
    } finally {
      setBusyId(null)
    }
  }

  if (loading) return <p className="empty">Загрузка промокодов…</p>
  if (error) return <p className="error">Не удалось загрузить промокоды: {error}</p>

  return (
    <section className="details">
      <h2>Промокоды</h2>

      <form className="checkout" onSubmit={handleSubmit} style={{ marginBottom: 24 }}>
        <h3>Новый промокод</h3>
        <label>
          Код
          <input name="code" value={form.code} onChange={handleChange} required />
        </label>
        <label>
          Скидка, %
          <input
            name="discount_percent"
            type="number"
            min="1"
            max="99"
            value={form.discount_percent}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Минимальная сумма
          <input
            name="min_total"
            type="number"
            min="0"
            step="0.01"
            value={form.min_total}
            onChange={handleChange}
          />
        </label>
        {submitError && <p className="error">{submitError}</p>}
        <div className="cart-actions">
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Создание…' : 'Создать'}
          </button>
        </div>
      </form>

      <div className="table-wrap">
        <table className="order-items">
          <thead>
            <tr>
              <th>Код</th>
              <th>Скидка</th>
              <th>Мин. сумма</th>
              <th>Использований</th>
              <th>Активен</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {promos.map((p) => (
              <tr key={p.id}>
                <td>{p.code}</td>
                <td>{p.discount_percent}%</td>
                <td>{formatPrice(p.min_total)}</td>
                <td>{p.usage_count}</td>
                <td>{p.is_active ? 'да' : 'нет'}</td>
                <td>
                  <button
                    type="button"
                    className="secondary"
                    disabled={busyId === p.id}
                    onClick={() => toggleActive(p)}
                  >
                    {p.is_active ? 'Деактивировать' : 'Активировать'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default ManagerPromosPage