import { Link } from 'react-router'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

function NoAccessPage() {
  useDocumentTitle('Нет доступа')
  return (
    <section className="details narrow">
      <h2>Нет доступа</h2>
      <p>Этот раздел доступен только сотрудникам магазина.</p>
      <Link to="/">← На главную</Link>
    </section>
  )
}

export default NoAccessPage