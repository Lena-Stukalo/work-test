/**
 * Ключі React Query. Усе, що містить вакансії (і списки, і деталі, і збережені),
 * лежить під ['vacancies'] — так оновлення «сердечка» охоплює весь кеш одним префіксом.
 */
export const vacancyKeys = {
  all: ['vacancies'] as const,
  lists: () => [...vacancyKeys.all, 'list'] as const,
  /** search — канонічний рядок параметрів (toSearchParams). */
  list: (search: string) => [...vacancyKeys.lists(), search] as const,
  /** null — некоректний id з адреси: запит не виконується (skipToken). */
  detail: (id: number | null) => [...vacancyKeys.all, 'detail', id] as const,
  favorites: () => [...vacancyKeys.all, 'favorites'] as const,
}

export const cityKeys = {
  all: ['cities'] as const,
}
