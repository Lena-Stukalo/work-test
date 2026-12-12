import {
  type InfiniteData,
  type QueryClient,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import type { VacanciesPage } from '@/api/types'
import type { FavoritesBatch } from '@/state/favoritesBatches'
import { vacancyQuery } from '@/state/queries'
import { vacancyKeys } from '@/state/queryKeys'

/** Вакансія з кешу списку чи збережених (там уже повні дані, зокрема опис). */
function findCachedVacancy(queryClient: QueryClient, id: number) {
  for (const query of queryClient.getQueryCache().findAll({ queryKey: vacancyKeys.lists() })) {
    const vacancy = (query.state.data as VacanciesPage | undefined)?.items.find((v) => v.id === id)
    if (vacancy) return { vacancy, updatedAt: query.state.dataUpdatedAt }
  }
  const favorites = queryClient.getQueryState<InfiniteData<FavoritesBatch>>(vacancyKeys.favorites())
  const vacancy = favorites?.data?.pages
    .flatMap((batch) => batch.favorites)
    .find((v) => v.id === id)
  return vacancy ? { vacancy, updatedAt: favorites!.dataUpdatedAt } : undefined
}

/**
 * Одна вакансія. Якщо користувач прийшов зі списку чи збережених, деталі показуються миттєво
 * з кешу, а свіжі дані підтягуються у фоні, коли кеш застарів (staleTime).
 *
 * `id: null` — адреса з некоректним id: запиту немає (skipToken у vacancyQuery), сторінка
 * одразу показує «не знайдено». Перевірка id — лише в одному місці, на сторінці.
 */
export function useVacancy(id: number | null) {
  const queryClient = useQueryClient()
  const cached = () => (id === null ? undefined : findCachedVacancy(queryClient, id))

  return useQuery({
    ...vacancyQuery(id),
    initialData: () => cached()?.vacancy,
    initialDataUpdatedAt: () => cached()?.updatedAt,
  })
}
