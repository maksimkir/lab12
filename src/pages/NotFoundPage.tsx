import { Link } from 'react-router'
import StatusMessage from '../shared/ui/StatusMessage'

function NotFoundPage() {
  return (
    <StatusMessage
      variant="empty"
      title="404 — сторінку не знайдено"
      actions={
        <>
          <Link to="/" className="button button--small">
            На головну
          </Link>
          <Link to="/pets" className="button button--small button--primary">
            До каталогу
          </Link>
        </>
      }
    >
      Можливо, посилання застаріло або містить помилку.
    </StatusMessage>
  )
}

export default NotFoundPage
