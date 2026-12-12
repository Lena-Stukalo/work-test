/**
 * Стан застосунку: серверні дані через TanStack Query (див. docs/state.md).
 * Сторінки й компоненти імпортують звідси: `import { useVacancies } from '@/state'`.
 * Лише те, чим вони реально користуються; решта (ключі, queryOptions, QueryClient) —
 * внутрішні модулі state/, їх імпортують напряму.
 */
export { citiesQuery } from './queries'
export { useFavoriteVacancies } from './useFavoriteVacancies'
export { useToggleFavorite } from './useToggleFavorite'
export { useVacancies } from './useVacancies'
export { useVacancy } from './useVacancy'
