/**
 * Стан застосунку: серверні дані через TanStack Query (див. docs/state.md).
 * Компоненти й сторінки імпортують звідси: `import { useVacancies } from '@/state'`.
 */
export { createQueryClient, shouldRetryQuery } from './queryClient'
export { cityKeys, vacancyKeys } from './queryKeys'
export {
  citiesQuery,
  favoritesQuery,
  normalizeVacanciesQuery,
  vacanciesQuery,
  vacancyQuery,
} from './queries'
export { useCities } from './hooks/useCities'
export { useFavoriteVacancies, type FavoritesView } from './hooks/useFavoriteVacancies'
export { useToggleFavorite } from './hooks/useToggleFavorite'
export { useVacancies } from './hooks/useVacancies'
export { useVacancy } from './hooks/useVacancy'
