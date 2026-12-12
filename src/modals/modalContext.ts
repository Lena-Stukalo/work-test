import { createContext, useContext } from 'react'

export type ShowErrorOptions = {
  title: string
  message: string
  /** Повтор дії. Поки проміс не завершиться, кнопка показує лоадер; успіх закриває модалку. */
  onRetry?: () => Promise<unknown>
}

type ModalContextValue = {
  showError: (options: ShowErrorOptions) => void
}

export const ModalContext = createContext<ModalContextValue | null>(null)

/** `const { showError } = useErrorModal()` */
export function useErrorModal(): ModalContextValue {
  const context = useContext(ModalContext)
  if (!context) throw new Error('useErrorModal() потребує <ModalProvider>')
  return context
}
