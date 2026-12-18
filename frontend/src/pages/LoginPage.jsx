import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext.js'

function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState(null)
  const [errorData, setErrorData] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const from = location.state?.from ?? '/'

  if (user !== null && !isSubmitting) {
    return <Navigate to="/" replace />
  }

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    setError(null)
    setErrorData(null)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)
    setErrorData(null)
    try {
      await login(form.username, form.password)
      navigate(from, { replace: true })
    } catch (error) {
      if (error.status === 401) {
        setError('Неверное имя пользователя или пароль')
      } else {
        setError(error.message)
        setErrorData(error.data)
      }
      setIsSubmitting(false)
    }
  }

  function fieldError(field) {
    if (!errorData) return null
    const msg = errorData[field]
    if (!msg) return null
    return Array.isArray(msg) ? msg.join(' ') : String(msg)
  }

  return (
    <form className="checkout narrow" onSubmit={handleSubmit}>
      <h2>Вход</h2>
      {location.state?.from && <p>Чтобы продолжить, войдите в магазин.</p>}
      <label>
        Имя пользователя
        <input
          name="username"
          autoComplete="username"
          value={form.username}
          onChange={handleChange}
          required
        />
      </label>
      {fieldError('username') && <p className="error">{fieldError('username')}</p>}
      <label>
        Пароль
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
          required
        />
      </label>
      {fieldError('password') && <p className="error">{fieldError('password')}</p>}
      {error && <p className="error">{error}</p>}
      <div className="cart-actions">
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Входим…' : 'Войти'}
        </button>
      </div>
      <p>
        Нет учётной записи?{' '}
        <Link to="/register" state={location.state}>
          Зарегистрироваться
        </Link>
      </p>
    </form>
  )
}

export default LoginPage