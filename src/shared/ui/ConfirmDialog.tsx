import { useEffect, useRef, type ReactNode } from 'react'
import './ConfirmDialog.scss'

interface ConfirmDialogProps {
  open: boolean
  title: string
  children?: ReactNode
  confirmLabel?: string
  danger?: boolean
  onConfirm: () => void
  onCancel: () => void
}

/**
 * Діалог підтвердження на основі нативного <dialog>: фокус-пастка, Esc і backdrop — від браузера.
 * Замінює window.confirm.
 */
function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel = 'Підтвердити',
  danger = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      aria-labelledby="confirm-dialog-title"
      onCancel={(event) => {
        event.preventDefault()
        onCancel()
      }}
      onClick={(event) => {
        // клік по backdrop (поза вмістом) закриває діалог
        if (event.target === event.currentTarget) onCancel()
      }}
    >
      <div className="confirm-dialog__content">
        <h2 className="confirm-dialog__title" id="confirm-dialog-title">
          {title}
        </h2>
        {children && <div className="confirm-dialog__text">{children}</div>}
        <div className="confirm-dialog__actions">
          <button type="button" className="button" onClick={onCancel}>
            Скасувати
          </button>
          <button
            type="button"
            className={`button ${danger ? 'button--danger' : 'button--primary'}`}
            onClick={onConfirm}
            autoFocus
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  )
}

export default ConfirmDialog
