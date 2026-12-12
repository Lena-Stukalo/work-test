import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

import { Heading } from './Heading'
import { Surface } from './Surface'
import { Text } from './Text'

type StateMessageProps = {
  title: string
  description?: ReactNode
  icon?: ReactNode
  /** Кнопка дії: «Спробувати ще раз», «Перейти до вакансій». */
  action?: ReactNode
  /** error — оголошується скрінрідером одразу (role="alert"). */
  tone?: 'neutral' | 'error'
}

/** Порожній стан і помилка завантаження всередині сторінки (у макеті їх немає — стиль з теми). */
export function StateMessage({
  title,
  description,
  icon,
  action,
  tone = 'neutral',
}: StateMessageProps) {
  return (
    <Surface
      variant="plain"
      role={tone === 'error' ? 'alert' : undefined}
      className="flex flex-col items-center gap-3 px-6 py-10 text-center"
    >
      {icon && (
        <div
          className={cn(
            'grid size-14 place-items-center rounded-pill',
            tone === 'error' ? 'bg-danger-bg text-danger-fg' : 'bg-accent-soft text-accent',
          )}
        >
          {icon}
        </div>
      )}
      <Heading level={2} variant="heading-md">
        {title}
      </Heading>
      {description && (
        <Text color="fg-muted" className="max-w-110">
          {description}
        </Text>
      )}
      {action && <div className="mt-2">{action}</div>}
    </Surface>
  )
}
