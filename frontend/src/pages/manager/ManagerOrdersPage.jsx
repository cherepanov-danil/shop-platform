import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'

function ManagerOrdersPage() {
  useDocumentTitle('Заказы — персонал')
  return (
    <section className="details">
      <h2>Заказы</h2>
      <p className="empty">Раздел в разработке: список заказов со сменой статусов.</p>
    </section>
  )
}

export default ManagerOrdersPage