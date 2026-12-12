import { QueryClientProvider, type QueryClient } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { ModalProvider } from '@/modals'
import { QueryDevtools } from './QueryDevtools'
import { createQueryClient } from '@/state/queryClient'

type AppProvidersProps = {
  children: ReactNode
  /** Для тестів: власний клієнт, щоб заповнити або перевірити кеш. */
  queryClient?: QueryClient
}

/**
 * Усе, що потрібно застосунку, крім роутера.
 * Серверний стан — TanStack Query; стан фільтрів і сторінок — у URL;
 * локальний стан інтерфейсу (відкрита модалка тощо) — useState у компонентах.
 */
export function AppProviders({ children, queryClient: external }: AppProvidersProps) {
  const [queryClient] = useState(() => external ?? createQueryClient())
  return (
    <QueryClientProvider client={queryClient}>
      <ModalProvider>{children}</ModalProvider>
      <QueryDevtools />
    </QueryClientProvider>
  )
}
