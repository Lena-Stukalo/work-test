import { createContext, useContext } from 'react'

export type ShowErrorOptions = {
  title: string
  message: string
  /** Повтор дії. Поки проміс не завершиться, кнопка показує лоадер; успіх закриває модалку. */
  onRetry?: () => Promise<unknown>
}

type ErrorModalContextValue = {
  showError: (options: ShowErrorOptions) => void
}

export const ErrorModalContext = createContext<ErrorModalContextValue | null>(null)

/** `const { showError } = useErrorModal()` */
export function useErrorModal(): ErrorModalContextValue {
  const context = useContext(ErrorModalContext)
  if (!context) throw new Error('useErrorModal() потребує <ErrorModalProvider>')
  return context
}
