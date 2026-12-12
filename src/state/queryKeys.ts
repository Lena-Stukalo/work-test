import type { VacanciesQuery } from '@/api/types'

/**
 * Ключі React Query. Усе, що містить вакансії (і списки, і деталі, і збережені),
 * лежить під ['vacancies'] — так оновлення «сердечка» охоплює весь кеш одним префіксом.
 */
export const vacancyKeys = {
  all: ['vacancies'] as const,
  lists: () => [...vacancyKeys.all, 'list'] as const,
  list: (query: VacanciesQuery) => [...vacancyKeys.lists(), query] as const,
  detail: (id: number) => [...vacancyKeys.all, 'detail', id] as const,
  favorites: () => [...vacancyKeys.all, 'favorites'] as const,
}

export const cityKeys = {
  all: ['cities'] as const,
}
