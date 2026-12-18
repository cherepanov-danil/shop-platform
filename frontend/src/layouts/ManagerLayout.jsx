import { useEffect } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext.js'
import ErrorBoundary from '../components/ErrorBoundary.jsx'

function ManagerLayout() {
  const location = useLocation()
  const { user, logout } = useAuth()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <>
      <header className="header">
        <NavLink to="/manager" className="brand">
          ТехноМаркет · Персонал
        </NavLink>
        <nav className="nav">
          <NavLink to="/manager" end>
            Заказы
          </NavLink>
          <NavLink to="/manager/products">Каталог</NavLink>
          <NavLink to="/manager/promos">Промокоды</NavLink>
          <NavLink to="/">← Витрина</NavLink>
          {user && <span className="nav-user">{user.username}</span>}
          <button type="button" className="nav-logout" onClick={logout}>
            Выйти
          </button>
        </nav>
      </header>
      <main className="main-content">
        <ErrorBoundary resetKey={location.key}>
          <Outlet />
        </ErrorBoundary>
      </main>
    </>
  )
}

export default ManagerLayout