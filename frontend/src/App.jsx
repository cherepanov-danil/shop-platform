import { Route, Routes } from 'react-router'
import Layout from './components/Layout.jsx'
import RequireAuth from './components/RequireAuth.jsx'
import RequireManager from './components/RequireManager.jsx'
import ManagerLayout from './layouts/ManagerLayout.jsx'
import CatalogPage from './pages/CatalogPage.jsx'
import ProductPage from './pages/ProductPage.jsx'
import CartPage from './pages/CartPage.jsx'
import CheckoutPage from './pages/CheckoutPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import MyOrdersPage from './pages/MyOrdersPage.jsx'
import OrderPage from './pages/OrderPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import ManagerOrdersPage from './pages/manager/ManagerOrdersPage.jsx'
import ManagerProductsPage from './pages/manager/ManagerProductsPage.jsx'
import ManagerPromosPage from './pages/manager/ManagerPromosPage.jsx'
import './App.css'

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
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="orders" element={<MyOrdersPage />} />
          <Route path="orders/:orderId" element={<OrderPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route path="/manager" element={<RequireManager />}>
        <Route element={<ManagerLayout />}>
          <Route index element={<ManagerOrdersPage />} />
          <Route path="products" element={<ManagerProductsPage />} />
          <Route path="promos" element={<ManagerPromosPage />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default App