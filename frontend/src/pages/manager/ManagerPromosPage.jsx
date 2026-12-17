import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'

function ManagerPromosPage() {
  useDocumentTitle('Промокоды — персонал')
  return (
    <section className="details">
      <h2>Промокоды</h2>
      <p className="empty">Раздел в разработке: список с числом использований, создание, деактивация.</p>
    </section>
  )
}

export default ManagerPromosPage