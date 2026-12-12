import { useLocation } from 'react-router'

import type { Vacancy } from '@/api/types'
import { VisuallyHidden } from '@/components/ui'

import { VacancyCard } from './VacancyCard'
import { VacancyCardSkeleton } from './VacancyCardSkeleton'

const listClass = 'm-0 flex list-none flex-col gap-4 p-0'

type VacancyListProps = {
  vacancies: Vacancy[]
  /** Підпис списку для скрінрідерів. */
  label: string
}

/** Список карток. Спільний для пошуку й збережених. */
export function VacancyList({ vacancies, label }: VacancyListProps) {
  // Адресу для «назад» з деталей беремо один раз на список, а не в кожній картці
  const { pathname, search } = useLocation()
  const from = pathname + search
  return (
    <ul aria-label={label} className={listClass}>
      {vacancies.map((vacancy) => (
        <li key={vacancy.id}>
          <VacancyCard vacancy={vacancy} from={from} />
        </li>
      ))}
    </ul>
  )
}

/** Стан завантаження списку. */
export function VacancyListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <ul aria-busy="true" className={listClass}>
      <VisuallyHidden as="li">Завантаження вакансій…</VisuallyHidden>
      {Array.from({ length: count }, (_, i) => (
        <li key={i}>
          <VacancyCardSkeleton />
        </li>
      ))}
    </ul>
  )
}
