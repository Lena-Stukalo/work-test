import type { ReactNode } from 'react'

import { Icon } from '@/components/Icon'

import { Button } from './Button'
import { StateMessage } from './StateMessage'

type QueryErrorStateProps = {
  /** «Не вдалося завантажити вакансії». */
  title: string
  description?: ReactNode
  onRetry: () => void
  /** Повтор триває: лоадер на кнопці. */
  isRetrying: boolean
}

/** Помилка завантаження сторінки з кнопкою «Спробувати ще раз» — однакова на всіх сторінках. */
export function QueryErrorState({
  title,
  description = "Перевірте з'єднання з інтернетом і спробуйте ще раз.",
  onRetry,
  isRetrying,
}: QueryErrorStateProps) {
  return (
    <StateMessage
      tone="error"
      icon={<Icon name="alert" />}
      title={title}
      description={description}
      action={
        <Button onClick={onRetry} isLoading={isRetrying}>
          Спробувати ще раз
        </Button>
      }
    />
  )
}
