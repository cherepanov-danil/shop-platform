import { useNavigate } from 'react-router'
import Cart from '../components/Cart.jsx'
import CatalogStatus from '../components/CatalogStatus.jsx'
import { useCart } from '../context/CartContext.js'
import { useCatalog } from '../context/CatalogContext.js'

function CartPage() {
  const { lines, finalTotal, discount, appliedPromo, changeQuantity, removeFromCart, clearCart, applyPromo, removePromo } = useCart()
  const { status } = useCatalog()
  const navigate = useNavigate()

  if (status !== 'success') {
    return <CatalogStatus />
  }

  return (
    <div className="narrow">
      <Cart
        lines={lines}
        total={finalTotal}
        appliedPromo={appliedPromo}
        discount={discount}
        onChangeQuantity={changeQuantity}
        onRemove={removeFromCart}
        onClear={clearCart}
        onCheckout={() => navigate('/checkout')}
        onApplyPromo={applyPromo}
        onRemovePromo={removePromo}
      />
    </div>
  )
}

export default CartPage