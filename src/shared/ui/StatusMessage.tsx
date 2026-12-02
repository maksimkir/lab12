import type { ReactNode } from 'react'
import './StatusMessage.scss'

export type StatusVariant = 'loading' | 'error' | 'empty' | 'success'

interface StatusMessageProps {
  variant: StatusVariant
  title?: string
  children?: ReactNode
  /** Для помилки — кнопка повторної спроби. */
  onRetry?: () => void
  retryLabel?: string
  /** Додаткові дії (наприклад, посилання "Скинути фільтри"). */
  actions?: ReactNode
  compact?: boolean
}

const ICONS: Record<StatusVariant, string> = {
  loading: '',
  error: '⚠️',
  empty: '🐾',
  success: '✅',
}

/** Окремий візуальний стан асинхронної операції: loading, error, empty або success. */
function StatusMessage({
  variant,
  title,
  children,
  onRetry,
  retryLabel = 'Спробувати ще',
  actions,
  compact = false,
}: StatusMessageProps) {
  return (
    <div
      className={`status-message status-message--${variant}${compact ? ' status-message--compact' : ''}`}
      role={variant === 'error' ? 'alert' : 'status'}
    >
      {variant === 'loading' ? (
        <span className="status-message__spinner" aria-hidden="true" />
      ) : (
        <span className="status-message__icon" aria-hidden="true">
          {ICONS[variant]}
        </span>
      )}
      <div className="status-message__body">
        {title && <p className="status-message__title">{title}</p>}
        {children && <div className="status-message__text">{children}</div>}
      </div>
      {(onRetry || actions) && (
        <div className="status-message__actions">
          {onRetry && (
            <button type="button" className="button button--primary button--small" onClick={onRetry}>
              ↻ {retryLabel}
            </button>
          )}
          {actions}
        </div>
      )}
    </div>
  )
}

export default StatusMessage
