import { type QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { type ReactNode, useState } from 'react'

import { ErrorModalProvider } from '@/modals'
import { createQueryClient } from '@/state/queryClient'

import { QueryDevtools } from './QueryDevtools'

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
      <ErrorModalProvider>{children}</ErrorModalProvider>
      <QueryDevtools />
    </QueryClientProvider>
  )
}
