import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext.js'
import NoAccessPage from '../pages/NoAccessPage.jsx'

function RequireManager() {
  const { user, status } = useAuth()
  const location = useLocation()

  if (status === 'checking') {
    return <p className="empty">Проверяем вход…</p>
  }
  if (user === null) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  if (!user.is_manager) {
    return <NoAccessPage />
  }
  return <Outlet />
}

export default RequireManager