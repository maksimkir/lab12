import { useToastStore } from '../model/toastStore'
import './ToastContainer.scss'

/** Область сповіщень: aria-live озвучує нові повідомлення скрінрідерам. */
function ToastContainer() {
  const toasts = useToastStore((state) => state.toasts)
  const dismiss = useToastStore((state) => state.dismiss)

  return (
    <div className="toast-container" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast--${toast.variant}`} role="status">
          <span className="toast__message">{toast.message}</span>
          <button
            type="button"
            className="button button--ghost button--icon toast__close"
            onClick={() => dismiss(toast.id)}
            aria-label="Закрити сповіщення"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  )
}

export default ToastContainer
