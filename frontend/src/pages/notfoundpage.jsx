import { Link, useLocation } from 'react-router'

function NotFoundPage() {
  const { pathname } = useLocation()
  return (
    <section className="details narrow">
      <h2>Страница не найдена</h2>
      <p>Адреса <code>{pathname}</code> в магазине нет.</p>
      <Link to="/">← На главную</Link>
    </section>
  )
}

export default NotFoundPage