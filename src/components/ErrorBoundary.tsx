import { Component, type ErrorInfo, type ReactNode } from 'react'

import { Icon } from '@/components/Icon'
import { PageLayout } from '@/components/layout/PageLayout'
import { Button, StateMessage } from '@/components/ui'

type ErrorBoundaryProps = { children: ReactNode }
type ErrorBoundaryState = { error: Error | null }

/**
 * Остання лінія оборони: помилка під час рендеру (баг, а не помилка API — ті обробляють сторінки)
 * замість білого екрана показує «Щось пішло не так» з кнопкою перезавантаження.
 * Деталі помилки — лише в dev-режимі.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return { error: error instanceof Error ? error : new Error(String(error)) }
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    // Тут можна підключити збір помилок (Sentry тощо); поки — консоль
    console.error('ErrorBoundary:', error, info.componentStack)
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children

    return (
      <PageLayout>
        <title>Щось пішло не так · Вакансії</title>
        <StateMessage
          tone="error"
          icon={<Icon name="alert" />}
          title="Щось пішло не так"
          description="Сторінка зламалася через непередбачену помилку. Перезавантажте її — дані не втратяться."
          action={<Button onClick={() => window.location.reload()}>Перезавантажити</Button>}
        />
        {import.meta.env.DEV && (
          <pre className="m-0 overflow-auto rounded-md bg-surface p-4 text-meta whitespace-pre-wrap text-danger-fg">
            {error.message}
            {'\n\n'}
            {error.stack}
          </pre>
        )}
      </PageLayout>
    )
  }
}
