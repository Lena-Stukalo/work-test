import { QueryClient } from '@tanstack/react-query'

import { ApiError } from '@/api/client'

/**
 * Повтор запиту має сенс лише для тимчасових збоїв: мережа, 5xx.
 * 404 (немає вакансії) і 422 (невалідні параметри) від повтору не зміняться.
 */
export function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError && !error.isNetwork && error.status < 500) return false
  return failureCount < 2
}

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Дані вакансій змінюються рідко: 30 с кеш вважається свіжим, без зайвих запитів
        staleTime: 30_000,
        retry: shouldRetryQuery,
        // refetchOnWindowFocus (за замовчуванням true): повернулися на вкладку — застарілі дані
        // підтягуються (наприклад, збережене в іншій вкладці)
      },
    },
  })
}
