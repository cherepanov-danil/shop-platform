import { useState } from 'react'
import { useAuth } from '../context/AuthContext.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

function ProfilePage() {
  useDocumentTitle('Мой профиль')
  const { user, updateProfile } = useAuth()
  
  const [form, setForm] = useState({
    first_name: user?.first_name ?? '',
    last_name: user?.last_name ?? '',
    email: user?.email ?? '',
  })
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    setSuccess(false)
    setError(null)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)
    try {
      await updateProfile(form)
      setSuccess(true)
    } catch (error) {
      setError(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="checkout narrow" onSubmit={handleSubmit}>
      <h2>Мой профиль</h2>
      <p>Логин: <b>{user.username}</b></p>
      
      <label>
        Имя
        <input
          name="first_name"
          value={form.first_name}
          onChange={handleChange}
        />
      </label>
      
      <label>
        Фамилия
        <input
          name="last_name"
          value={form.last_name}
          onChange={handleChange}
        />
      </label>
      
      <label>
        Электронная почта
        <input
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
        />
      </label>

      {error && <p className="error">{error}</p>}
      {success && <p className="success">Профиль успешно обновлен!</p>}

      <div className="cart-actions">
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Сохранение…' : 'Сохранить изменения'}
        </button>
      </div>
    </form>
  )
}

export default ProfilePage