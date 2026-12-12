import { infiniteQueryOptions, keepPreviousData, queryOptions } from '@tanstack/react-query'
import { getCities, getVacancies, getVacancy } from '@/api/client'
import { fetchFavoritesBatch, firstFavoritesRange, nextFavoritesRange } from '@/api/favorites'
import { cityKeys, vacancyKeys } from './queryKeys'
import type { VacanciesQuery } from '@/api/types'

/**
 * Опис кожного запиту в одному місці (queryOptions). Їх використовують хуки (useQuery),
 * prefetch (queryClient.prefetchQuery) і тести — ключ і функція ніде не дублюються.
 */

/**
 * Приводить параметри до канонічного вигляду: «  react » і «react», page 1 і без page,
 * remote: false і без remote — це той самий запит і той самий запис у кеші.
 */
export function normalizeVacanciesQuery(query: VacanciesQuery): VacanciesQuery {
  const q = query.q?.trim()
  return {
    ...(q ? { q } : {}),
    ...(query.city !== undefined ? { city: query.city } : {}),
    ...(query.salaryFrom !== undefined ? { salaryFrom: query.salaryFrom } : {}),
    ...(query.remote ? { remote: true } : {}),
    ...(query.page !== undefined && query.page > 1 ? { page: query.page } : {}),
  }
}

/** Сторінка списку. Під час зміни фільтрів чи сторінки показуємо попередні дані, а не скелетон. */
export const vacanciesQuery = (query: VacanciesQuery) => {
  const normalized = normalizeVacanciesQuery(query)
  return queryOptions({
    queryKey: vacancyKeys.list(normalized),
    queryFn: ({ signal }) => getVacancies(normalized, signal),
    placeholderData: keepPreviousData,
  })
}

export const vacancyQuery = (id: number) =>
  queryOptions({
    queryKey: vacancyKeys.detail(id),
    queryFn: ({ signal }) => getVacancy(id, signal),
  })

/** Міста майже не змінюються: завантажуємо один раз за сесію. */
export const citiesQuery = queryOptions({
  queryKey: cityKeys.all,
  queryFn: ({ signal }) => getCities(signal),
  staleTime: Infinity,
  gcTime: Infinity,
})

/**
 * Збережені — нескінченний запит порціями по 2 сторінки API:
 * перша порція одразу, кожна наступна — за «Завантажити більше».
 */
export const favoritesQuery = infiniteQueryOptions({
  queryKey: vacancyKeys.favorites(),
  queryFn: ({ pageParam, signal }) => fetchFavoritesBatch(pageParam, signal),
  initialPageParam: firstFavoritesRange,
  getNextPageParam: nextFavoritesRange,
})
