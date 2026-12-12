/**
 * Стан застосунку: серверні дані через TanStack Query (див. docs/state.md).
 * Компоненти й сторінки імпортують звідси: `import { useVacancies } from '@/state'`.
 */
export { createQueryClient, shouldRetryQuery } from './queryClient'
export { cityKeys, vacancyKeys } from './queryKeys'
export { citiesQuery, favoritesQuery, vacanciesQuery, vacancyQuery } from './queries'
export { useFavoriteVacancies, type FavoritesView } from './useFavoriteVacancies'
export { useToggleFavorite } from './useToggleFavorite'
export { useVacancies } from './useVacancies'
export { useVacancy } from './useVacancy'
