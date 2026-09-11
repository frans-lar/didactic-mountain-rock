import { useEffect, useRef, type ReactNode } from 'react'

interface Props {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
}

/**
 * Dialog byggd på webbläsarens egen <dialog>, så att fokuslås, Esc och
 * bakgrundsdämpning fungerar utan eget pillande.
 */
export function Modal({ open, title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      className="dialog"
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        // Esc ska gå genom samma väg som avbryt-knappen.
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        // Klick utanför innehållet stänger, klick inuti gör inget.
        if (event.target === ref.current) onClose()
      }}
    >
      <div className="dialog__inre">
        <h2>{title}</h2>
        {children}
      </div>
    </dialog>
  )
}
