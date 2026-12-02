import { isRouteErrorResponse, Link, useRouteError } from 'react-router'
import StatusMessage from '../shared/ui/StatusMessage'

/** errorElement маршрутів: неочікувана помилка рендеру або завантаження lazy-модуля. */
function RouteErrorPage() {
  const error = useRouteError()
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'Невідома помилка'

  return (
    <div style={{ padding: '1rem' }}>
      <StatusMessage
        variant="error"
        title="Щось пішло не так"
        onRetry={() => window.location.reload()}
        retryLabel="Перезавантажити"
        actions={
          <Link to="/" className="button button--small">
            На головну
          </Link>
        }
      >
        {message}
      </StatusMessage>
    </div>
  )
}

export default RouteErrorPage
