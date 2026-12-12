import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { ErrorModal } from './ErrorModal'
import { ModalContext, type ShowErrorOptions } from './modalContext'

type ErrorState = ShowErrorOptions & { id: number }

/**
 * Глобальні модалки помилок. Одна за раз: нова помилка замінює попередню
 * (наприклад, повтор теж не вдався — показуємо свіжий текст).
 */
export function ModalProvider({ children }: { children: ReactNode }) {
  const [error, setError] = useState<ErrorState | null>(null)
  const [retrying, setRetrying] = useState(false)
  const nextId = useRef(0)
  const currentId = useRef<number | null>(null)

  const showError = useCallback((options: ShowErrorOptions) => {
    const id = ++nextId.current
    currentId.current = id
    setRetrying(false)
    setError({ ...options, id })
  }, [])

  const close = useCallback(() => {
    currentId.current = null
    setRetrying(false)
    setError(null)
  }, [])

  const retry = useCallback(async () => {
    if (!error?.onRetry) return
    const id = error.id
    setRetrying(true)
    try {
      await error.onRetry()
      if (currentId.current === id) close()
    } catch {
      // Якщо повтор показав нову помилку, її модалка вже на місці; інакше лишаємо поточну
      if (currentId.current === id) setRetrying(false)
    }
  }, [error, close])

  const value = useMemo(() => ({ showError }), [showError])

  return (
    <ModalContext.Provider value={value}>
      {children}
      <ErrorModal
        open={error !== null}
        onClose={close}
        title={error?.title ?? ''}
        message={error?.message ?? ''}
        onRetry={error?.onRetry ? retry : undefined}
        isRetrying={retrying}
      />
    </ModalContext.Provider>
  )
}
