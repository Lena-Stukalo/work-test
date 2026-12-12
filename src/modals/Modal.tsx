import { type ReactNode, useEffect, useId, useRef } from 'react'

import { Heading } from '@/components/ui/Heading'
import { Text } from '@/components/ui/Text'
import { cn } from '@/lib/cn'

type ModalTone = 'neutral' | 'error'

export type ModalProps = {
  open: boolean
  /** Закриття: кнопка, Esc або клік по фону. */
  onClose: () => void
  title: string
  description?: ReactNode
  icon?: ReactNode
  tone?: ModalTone
  /** Кнопки внизу. Перша в розмітці — головна (на mobile стає зверху). */
  actions?: ReactNode
  /** role="alertdialog": для помилок, що потребують реакції. */
  alert?: boolean
}

/**
 * Базова модалка на нативному <dialog>: фокус усередині, Esc, фон недоступний
 * для скрінрідерів і клавіатури — без сторонніх бібліотек. Макета для модалок немає,
 * стиль — з теми (як у картки деталей).
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  icon,
  tone = 'neutral',
  actions,
  alert = false,
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      // autoFocus від React спрацьовує ще до showModal(), коли dialog закритий, — фокусуємо самі
      dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      role={alert ? 'alertdialog' : undefined}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      // Preflight обнуляє margin, а саме margin: auto центрує нативний dialog
      className="m-auto w-[calc(100%-2rem)] max-w-modal overflow-visible border-0 bg-transparent p-0 text-fg backdrop:bg-overlay open:animate-modal-in"
      // Esc: браузер закрив би dialog сам, але стан тримає React
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      // Клік по фону: подія приходить на сам <dialog>, а не на панель
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      {open && (
        <div className="flex flex-col gap-3 rounded-2xl bg-surface p-6 shadow-overlay md:rounded-xl md:p-8">
          {icon && (
            <div
              className={cn(
                'mb-1 grid size-12 place-items-center rounded-pill',
                tone === 'error' ? 'bg-danger-bg text-danger-fg' : 'bg-accent-soft text-accent',
              )}
            >
              {icon}
            </div>
          )}
          <Heading level={2} variant="heading-md" id={titleId}>
            {title}
          </Heading>
          {description && (
            <Text id={descriptionId} color="fg-muted">
              {description}
            </Text>
          )}
          {actions && (
            <div className="mt-3 flex flex-col gap-2 *:w-full md:flex-row-reverse md:justify-start md:*:w-auto">
              {actions}
            </div>
          )}
        </div>
      )}
    </dialog>
  )
}
