import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext.js'

const initialForm = { username: '', email: '', password: '', password2: '' }

function RegisterPage() {
  const { user, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState(null)
  const [errorData, setErrorData] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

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
    if (form.password !== form.password2) {
      setError('Пароли не совпадают')
      return
    }
    setIsSubmitting(true)
    setError(null)
    setErrorData(null)
    try {
      await register({ username: form.username, email: form.email, password: form.password })
      navigate(location.state?.from ?? '/', { replace: true })
    } catch (error) {
      setError(error.message)
      setErrorData(error.data)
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
      <h2>Регистрация</h2>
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
        Электронная почта
        <input name="email" type="email" value={form.email} onChange={handleChange} />
      </label>
      {fieldError('email') && <p className="error">{fieldError('email')}</p>}
      <label>
        Пароль
        <input
          name="password"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={handleChange}
          required
        />
      </label>
      {fieldError('password') && <p className="error">{fieldError('password')}</p>}
      <label>
        Пароль ещё раз
        <input
          name="password2"
          type="password"
          autoComplete="new-password"
          value={form.password2}
          onChange={handleChange}
          required
        />
      </label>
      {error && <p className="error">{error}</p>}
      <div className="cart-actions">
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Регистрируем…' : 'Зарегистрироваться'}
        </button>
      </div>
      <p>
        Уже есть учётная запись?{' '}
        <Link to="/login" state={location.state}>
          Войти
        </Link>
      </p>
    </form>
  )
}

export default RegisterPage