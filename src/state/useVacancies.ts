import { usePrefetchQuery, useQuery } from '@tanstack/react-query'

import type { VacanciesQuery } from '@/api/types'
import { vacanciesQuery } from '@/state/queries'

/**
 * Сторінка списку вакансій.
 * - Попередні дані лишаються на екрані, поки вантажиться нова сторінка (`isPlaceholderData`).
 * - Наступна сторінка завантажується наперед: перехід на неї миттєвий (API відповідає до 1,4 с).
 */
export function useVacancies(query: VacanciesQuery) {
  const result = useQuery(vacanciesQuery(query))
  const { data, isPlaceholderData } = result

  // Коли наступної сторінки немає, передаємо поточний запит: він уже в кеші,
  // тож usePrefetchQuery нічого не робить (хук не можна викликати умовно)
  const hasNext = data !== undefined && !isPlaceholderData && data.page < data.pages
  usePrefetchQuery(vacanciesQuery(hasNext ? { ...query, page: data.page + 1 } : query))

  return result
}
