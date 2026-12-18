import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import Layout from './components/Layout.jsx'
import RequireAuth from './components/RequireAuth.jsx'
import RequireManager from './components/RequireManager.jsx'
import ManagerLayout from './layouts/ManagerLayout.jsx'
import CatalogPage from './pages/CatalogPage.jsx'
import ProductPage from './pages/ProductPage.jsx'
import CartPage from './pages/CartPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

// Ленивая загрузка: код этих страниц попадёт в отдельные JS-файлы
const CheckoutPage = lazy(() => import('./pages/CheckoutPage.jsx'))
const MyOrdersPage = lazy(() => import('./pages/MyOrdersPage.jsx'))
const OrderPage = lazy(() => import('./pages/OrderPage.jsx'))
const ProfilePage = lazy(() => import('./pages/ProfilePage.jsx'))

const ManagerOrdersPage = lazy(() => import('./pages/manager/ManagerOrdersPage.jsx'))
const ManagerProductsPage = lazy(() => import('./pages/manager/ManagerProductsPage.jsx'))
const ManagerPromosPage = lazy(() => import('./pages/manager/ManagerPromosPage.jsx'))

function PageFallback() {
  return <p className="empty">Загрузка страницы…</p>
}

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<CatalogPage />} />
        <Route path="products/:productId" element={<ProductPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />

        <Route element={<RequireAuth />}>
          <Route
            path="checkout"
            element={
              <Suspense fallback={<PageFallback />}>
                <CheckoutPage />
              </Suspense>
            }
          />
          <Route
            path="orders"
            element={
              <Suspense fallback={<PageFallback />}>
                <MyOrdersPage />
              </Suspense>
            }
          />
          <Route
            path="orders/:orderId"
            element={
              <Suspense fallback={<PageFallback />}>
                <OrderPage />
              </Suspense>
            }
          />
          <Route
            path="profile"
            element={
              <Suspense fallback={<PageFallback />}>
                <ProfilePage />
              </Suspense>
            }
          />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route path="/manager" element={<RequireManager />}>
        <Route element={<ManagerLayout />}>
          <Route
            index
            element={
              <Suspense fallback={<PageFallback />}>
                <ManagerOrdersPage />
              </Suspense>
            }
          />
          <Route
            path="products"
            element={
              <Suspense fallback={<PageFallback />}>
                <ManagerProductsPage />
              </Suspense>
            }
          />
          <Route
            path="promos"
            element={
              <Suspense fallback={<PageFallback />}>
                <ManagerPromosPage />
              </Suspense>
            }
          />
        </Route>
      </Route>
    </Routes>
  )
}

export default App