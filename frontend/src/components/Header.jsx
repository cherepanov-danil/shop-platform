import { Link, NavLink } from 'react-router'
import { useAuth } from '../context/AuthContext.js'
import { useCart } from '../context/CartContext.js'
import { useTheme } from '../context/ThemeContext.js'
import { formatPrice } from '../utils/format.js'

function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const order = ['light', 'dark', 'system']
  const next = order[(order.indexOf(theme) + 1) % order.length]
  const icons = { light: '☀️', dark: '🌙', system: '🖥️' }
  const titles = {
    light: 'Светлая тема — нажмите, чтобы включить тёмную',
    dark: 'Тёмная тема — нажмите, чтобы включить системную',
    system: 'Как в системе — нажмите, чтобы включить светлую',
  }
  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={`Тема: ${theme}`}
      title={titles[theme]}
      onClick={() => setTheme(next)}
    >
      {icons[theme]}
    </button>
  )
}

function Header() {
  const { count, finalTotal } = useCart()
  const { user, logout } = useAuth()

  return (
    <header className="header">
      <Link to="/" className="brand">
        ТехноМаркет
      </Link>
      <nav className="nav">
        <NavLink to="/" end>
          Каталог
        </NavLink>
        <NavLink to="/cart">
          {count > 0 ? `Корзина: ${count} шт. на ${formatPrice(finalTotal)}` : 'Корзина'}
        </NavLink>
        {user ? (
          <>
            <NavLink to="/orders">Мои заказы</NavLink>
            {user.is_manager && <NavLink to="/manager">Персонал</NavLink>}
            <NavLink to="/profile" className="nav-user" style={{ textDecoration: 'underline' }}>
              {user.username}
            </NavLink>
            <button type="button" className="nav-logout" onClick={logout}>
              Выйти
            </button>
          </>
        ) : (
          <NavLink to="/login">Войти</NavLink>
        )}
        <ThemeToggle />
      </nav>
    </header>
  )
}

export default Header