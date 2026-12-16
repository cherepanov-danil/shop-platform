import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import Header from './Header.jsx'

function Layout() {
  const { pathname } = useLocation()
  
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <Header />
      <main className="main-content">
        <Outlet />
      </main>
    </>
  )
}

export default Layout