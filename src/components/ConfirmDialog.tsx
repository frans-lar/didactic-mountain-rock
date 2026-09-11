import { Modal } from './Modal'

interface Props {
  open: boolean
  title: string
  /** Vad som faktiskt försvinner, skrivet så att det går att förstå. */
  message: string
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}

/** Samma bekräftelse för allt som tar bort något. */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <Modal open={open} title={title} onClose={onCancel}>
      <p>{message}</p>
      <div className="dialog__knappar">
        <button type="button" className="knapp" onClick={onCancel}>
          Avbryt
        </button>
        <button type="button" className="knapp knapp--fara" onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
