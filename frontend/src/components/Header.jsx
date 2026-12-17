import { Link, NavLink } from 'react-router'
import { useAuth } from '../context/AuthContext.js'
import { useCart } from '../context/CartContext.js'
import { formatPrice } from '../utils/format.js'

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
      </nav>
    </header>
  )
}

export default Header