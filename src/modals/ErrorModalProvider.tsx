import { type ReactNode, useCallback, useMemo, useState } from 'react'

import { ErrorModal } from './ErrorModal'
import { ErrorModalContext, type ShowErrorOptions } from './errorModalContext'

/**
 * Глобальна модалка помилки дії (збереження вакансії тощо). Одна за раз: нова помилка замінює
 * попередню — наприклад, якщо повтор теж не вдався, показуємо свіжий текст.
 *
 * Стан — дві змінні: поточна помилка й та, для якої триває повтор. Порівняння за об'єктом
 * замінює лічильники: нова помилка — новий об'єкт, тож повтор старої її не закриє й не «зависне».
 */
export function ErrorModalProvider({ children }: { children: ReactNode }) {
  const [error, setError] = useState<ShowErrorOptions | null>(null)
  const [retryingFor, setRetryingFor] = useState<ShowErrorOptions | null>(null)

  const showError = useCallback((options: ShowErrorOptions) => setError(options), [])
  const close = () => setError(null)

  const retry = async () => {
    const current = error
    if (!current?.onRetry) return
    setRetryingFor(current)
    try {
      await current.onRetry()
      // Закриваємо, лише якщо за час повтору не з'явилась інша помилка
      setError((shown) => (shown === current ? null : shown))
    } catch {
      // Невдалий повтор: модалка лишається (або її вже замінила нова помилка)
    } finally {
      setRetryingFor((r) => (r === current ? null : r))
    }
  }

  const value = useMemo(() => ({ showError }), [showError])

  return (
    <ErrorModalContext.Provider value={value}>
      {children}
      <ErrorModal
        open={error !== null}
        onClose={close}
        title={error?.title ?? ''}
        message={error?.message ?? ''}
        onRetry={error?.onRetry ? retry : undefined}
        isRetrying={error !== null && retryingFor === error}
      />
    </ErrorModalContext.Provider>
  )
}
