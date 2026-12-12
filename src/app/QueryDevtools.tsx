import { lazy, Suspense } from 'react'

// Лише в dev: у продакшн-збірку devtools не потрапляють
const ReactQueryDevtools = import.meta.env.DEV
  ? lazy(() =>
      import('@tanstack/react-query-devtools').then((m) => ({ default: m.ReactQueryDevtools })),
    )
  : null

/** Панель React Query (кнопка в куті екрана): кеш, стан запитів, ручний refetch. */
export function QueryDevtools() {
  if (!ReactQueryDevtools || import.meta.env.MODE === 'test') return null
  return (
    <Suspense>
      <ReactQueryDevtools buttonPosition="bottom-left" />
    </Suspense>
  )
}
