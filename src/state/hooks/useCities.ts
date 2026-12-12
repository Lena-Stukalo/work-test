import { useQuery } from '@tanstack/react-query'
import { citiesQuery } from '@/state/queries'

/** Список міст для фільтра. Кешується на всю сесію. */
export function useCities() {
  return useQuery(citiesQuery)
}
