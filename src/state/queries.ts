import {
  infiniteQueryOptions,
  keepPreviousData,
  queryOptions,
  skipToken,
} from '@tanstack/react-query'

import { getCities, getVacancies, getVacancy } from '@/api/client'
import type { VacanciesQuery } from '@/api/types'
import { toSearchParams } from '@/api/vacanciesQuery'
import {
  fetchFavoritesBatch,
  firstFavoritesRange,
  nextFavoritesRange,
} from '@/state/favoritesBatches'

import { cityKeys, vacancyKeys } from './queryKeys'

/**
 * Опис кожного запиту в одному місці (queryOptions). Їх використовують хуки (useQuery),
 * prefetch (queryClient.prefetchQuery) і тести — ключ і функція ніде не дублюються.
 */

/** Сторінка списку. Під час зміни фільтрів чи сторінки показуємо попередні дані, а не скелетон. */
export const vacanciesQuery = (query: VacanciesQuery) =>
  queryOptions({
    // Ключ — канонічний рядок параметрів: однакові по суті запити ділять один запис у кеші
    queryKey: vacancyKeys.list(toSearchParams(query).toString()),
    queryFn: ({ signal }) => getVacancies(query, signal),
    placeholderData: keepPreviousData,
  })

/** Одна вакансія. `null` — некоректний id з адреси: skipToken, запит не виконується. */
export const vacancyQuery = (id: number | null) =>
  queryOptions({
    queryKey: vacancyKeys.detail(id),
    queryFn: id === null ? skipToken : ({ signal }) => getVacancy(id, signal),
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
