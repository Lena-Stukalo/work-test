import { useQuery, useQueryClient, type InfiniteData } from '@tanstack/react-query'
import { vacancyQuery } from '@/state/queries'
import { vacancyKeys } from '@/state/queryKeys'
import type { FavoritesBatch } from '@/api/favorites'
import type { VacanciesPage } from '@/api/types'

/**
 * Одна вакансія. Список уже містить повні дані вакансії (зокрема опис), тож якщо користувач
 * прийшов зі списку чи збережених, деталі показуються миттєво з кешу, а свіжі дані
 * підтягуються у фоні, коли кеш застарів (staleTime).
 */
export function useVacancy(id: number) {
  const queryClient = useQueryClient()

  return useQuery({
    ...vacancyQuery(id),
    enabled: Number.isInteger(id) && id > 0,
    initialData: () => findCachedVacancy(id)?.vacancy,
    initialDataUpdatedAt: () => findCachedVacancy(id)?.updatedAt,
  })

  function findCachedVacancy(vacancyId: number) {
    for (const query of queryClient.getQueryCache().findAll({ queryKey: vacancyKeys.lists() })) {
      const vacancy = (query.state.data as VacanciesPage | undefined)?.items.find(
        (v) => v.id === vacancyId,
      )
      if (vacancy) return { vacancy, updatedAt: query.state.dataUpdatedAt }
    }
    const favorites = queryClient.getQueryState<InfiniteData<FavoritesBatch>>(
      vacancyKeys.favorites(),
    )
    const vacancy = favorites?.data?.pages
      .flatMap((batch) => batch.favorites)
      .find((v) => v.id === vacancyId)
    return vacancy ? { vacancy, updatedAt: favorites!.dataUpdatedAt } : undefined
  }
}
