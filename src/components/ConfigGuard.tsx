import type { ReactNode } from 'react'

import { getBaseUrl } from '@/api/client'
import { Icon } from '@/components/Icon'
import { PageLayout } from '@/components/layout/PageLayout'
import { StateMessage } from '@/components/ui'

/**
 * Перевіряє конфігурацію до рендеру застосунку. Без VITE_API_BASE_URL жоден запит не спрацює,
 * тож замість білого екрана чи загального «Щось пішло не так» показуємо, що саме не так.
 * Повідомлення видно й у продакшні: це помилка того, хто деплоїть, і в ньому немає секретів.
 */
export function ConfigGuard({ children }: { children: ReactNode }) {
  let configError: string | null = null
  try {
    getBaseUrl()
  } catch (error) {
    configError = error instanceof Error ? error.message : String(error)
  }

  if (configError) {
    return (
      <PageLayout>
        <title>Застосунок не налаштовано · Вакансії</title>
        <StateMessage
          tone="error"
          icon={<Icon name="alert" />}
          title="Застосунок не налаштовано"
          description={configError}
        />
      </PageLayout>
    )
  }

  return children
}
