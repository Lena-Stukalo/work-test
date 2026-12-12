import { Icon } from '@/components/Icon'
import { Button } from '@/components/ui/Button'

import { Modal } from './Modal'

export type ErrorModalProps = {
  open: boolean
  onClose: () => void
  title: string
  message: string
  /** Якщо передано — кнопка «Спробувати ще раз». */
  onRetry?: () => void
  isRetrying?: boolean
}

/** Модалка після помилки дії (збереження вакансії тощо). */
export function ErrorModal({
  open,
  onClose,
  title,
  message,
  onRetry,
  isRetrying = false,
}: ErrorModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      alert
      tone="error"
      icon={<Icon name="heart" />}
      title={title}
      description={message}
      actions={
        <>
          {onRetry && (
            <Button onClick={onRetry} isLoading={isRetrying} data-autofocus>
              {isRetrying ? 'Повторюємо…' : 'Спробувати ще раз'}
            </Button>
          )}
          <Button variant="secondary" onClick={onClose} data-autofocus={!onRetry || undefined}>
            Закрити
          </Button>
        </>
      }
    />
  )
}
