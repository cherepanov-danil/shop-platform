import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'

function ManagerProductsPage() {
  useDocumentTitle('Каталог — персонал')
  return (
    <section className="details">
      <h2>Каталог товаров</h2>
      <p className="empty">Раздел в разработке: список товаров, добавление и редактирование с фото.</p>
    </section>
  )
}

export default ManagerProductsPage