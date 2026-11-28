import { Dialog, FormActions } from '@kiridey/orbit-ui'
import type { ReactNode } from 'react'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  footer?: ReactNode
  width?: string
}

export function Modal({ open, onClose, title, children, footer, width }: ModalProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onClose() }} title={title}>
      <div className="listra-dialog-body" data-wide={Boolean(width)}>{children}</div>
      {footer && <footer className="listra-dialog-footer"><FormActions stackOnNarrow>{footer}</FormActions></footer>}
    </Dialog>
  )
}
