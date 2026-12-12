import { useQuery } from '@tanstack/react-query'
import { Navigate, useLocation, useSearchParams } from 'react-router'

import { ApiError } from '@/api/client'
import type { VacanciesPage as VacanciesPageData } from '@/api/types'
import {
  hasActiveFilters,
  parseVacanciesQuery,
  toSearchParams,
  type VacancyFilterValues,
} from '@/api/vacanciesQuery'
import { FavoritesLink } from '@/components/favorites/FavoritesLink'
import { Icon } from '@/components/Icon'
import { PageHeader, PageLayout } from '@/components/layout/PageLayout'
import {
  Button,
  Heading,
  Pagination,
  QueryErrorState,
  Skeleton,
  StateMessage,
  VisuallyHidden,
} from '@/components/ui'
import { VacancyFilters } from '@/components/vacancy/VacancyFilters'
import { VacancyList, VacancyListSkeleton } from '@/components/vacancy/VacancyList'
import { cn } from '@/lib/cn'
import { pluralize } from '@/lib/format'
import { toHref } from '@/lib/searchParams'
import { citiesQuery, useVacancies } from '@/state'

/**
 * Список вакансій із пошуком, фільтрами й пагінацією.
 * Стан (фільтри, сторінка) — в URL; дані — TanStack Query (useVacancies, citiesQuery).
 * Сторінка збирає дані й дії; що саме показати, вирішують VacanciesTitle і VacanciesContent.
 */
export function VacanciesPage() {
  const { pathname } = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  // Один парсер для адреси: фільтри й сторінка, некоректне відкинуто
  const query = parseVacanciesQuery(searchParams)
  const { page = 1, ...filters } = query
  // Зміна ключа перемальовує форму з новими значеннями (кнопка «Назад», скидання)
  const filtersKey = toSearchParams(filters).toString()

  const cities = useQuery(citiesQuery)
  const vacancies = useVacancies(query)
  const { data, error, isPlaceholderData } = vacancies

  // Новий пошук — новий запис в історії й перша сторінка
  const applyFilters = (next: VacancyFilterValues) => setSearchParams(toSearchParams(next))
  const resetFilters = () => setSearchParams(new URLSearchParams())
  const getHref = (target: number) => toHref(pathname, toSearchParams({ ...query, page: target }))

  // 422: API не прийняв параметри (наприклад, місто, якого немає)
  const fieldErrors = error instanceof ApiError && error.status === 422 ? error.fieldErrors : null

  // Сторінки більше немає (руками змінили URL або вакансій поменшало): ведемо на останню
  if (data && !isPlaceholderData && data.pages > 0 && page > data.pages) {
    return <Navigate to={getHref(data.pages)} replace />
  }

  return (
    <PageLayout>
      <title>{filters.q ? `«${filters.q}» · Вакансії` : 'Вакансії'}</title>

      <PageHeader>
        <VacanciesTitle total={data?.total} isPending={vacancies.isPending} />
        <FavoritesLink />
      </PageHeader>

      <VacancyFilters
        key={filtersKey}
        initial={filters}
        onSubmit={applyFilters}
        cities={cities.data}
        citiesLoading={cities.isPending}
        // Новий пошук вантажиться, а на екрані ще попередні результати
        isSearching={isPlaceholderData}
        serverErrors={fieldErrors ?? undefined}
      />

      <VacanciesContent
        data={data}
        isPending={vacancies.isPending}
        isError={vacancies.isError}
        isPlaceholderData={isPlaceholderData}
        fieldErrors={fieldErrors}
        filtersActive={hasActiveFilters(query)}
        page={page}
        getHref={getHref}
        onRetry={() => vacancies.refetch()}
        isRetrying={vacancies.isRefetching}
        onResetFilters={resetFilters}
      />
    </PageLayout>
  )
}

/** «Знайдено 1 вакансію», «Знайдено 3 вакансії», «Знайдено 40 вакансій». */
function VacanciesTitle({ total, isPending }: { total?: number; isPending: boolean }) {
  if (total !== undefined) {
    return (
      <>
        <Heading level={1}>
          Знайдено {total} {pluralize(total, ['вакансію', 'вакансії', 'вакансій'])}
        </Heading>
        {/* Окремий статус для скрінрідера: заголовок не live-регіон, а про новий результат пошуку
            варто повідомити */}
        <VisuallyHidden role="status">Оновлено результати: {total}</VisuallyHidden>
      </>
    )
  }
  if (isPending) {
    return (
      <>
        <h1 className="sr-only">Вакансії</h1>
        <Skeleton className="h-8.5 w-72 max-w-full" />
      </>
    )
  }
  // Помилка: кількості немає, але заголовок сторінки лишається
  return <Heading level={1}>Вакансії</Heading>
}

type VacanciesContentProps = {
  data: VacanciesPageData | undefined
  isPending: boolean
  isError: boolean
  isPlaceholderData: boolean
  /** Помилки валідації від API (422). */
  fieldErrors: Readonly<Record<string, string>> | null
  filtersActive: boolean
  page: number
  getHref: (page: number) => string
  onRetry: () => void
  isRetrying: boolean
  onResetFilters: () => void
}

/** Що показати під фільтрами: стан за станом, ранніми return. */
function VacanciesContent({
  data,
  isPending,
  isError,
  isPlaceholderData,
  fieldErrors,
  filtersActive,
  page,
  getHref,
  onRetry,
  isRetrying,
  onResetFilters,
}: VacanciesContentProps) {
  const resetButton = (
    <Button variant="secondary" onClick={onResetFilters}>
      Скинути фільтри
    </Button>
  )

  if (isPending) return <VacancyListSkeleton count={4} />

  if (fieldErrors) {
    return (
      <StateMessage
        tone="error"
        icon={<Icon name="alert" />}
        title="Не вдалося застосувати фільтри"
        description={Object.values(fieldErrors).join('. ')}
        action={resetButton}
      />
    )
  }

  if (isError && !data) {
    return (
      <QueryErrorState
        title="Не вдалося завантажити вакансії"
        onRetry={onRetry}
        isRetrying={isRetrying}
      />
    )
  }

  if (!data) return null

  if (data.total === 0) {
    return (
      <StateMessage
        icon={<Icon name="search" />}
        title="Вакансій не знайдено"
        description={
          filtersActive
            ? 'Спробуйте змінити запит або прибрати частину фільтрів.'
            : 'Зараз відкритих вакансій немає. Загляньте пізніше.'
        }
        action={filtersActive ? resetButton : undefined}
      />
    )
  }

  return (
    <>
      {/* Поки вантажаться нові результати, показуємо попередні, приглушені */}
      <div
        aria-busy={isPlaceholderData || undefined}
        className={cn(
          'transition-opacity duration-200 ease-standard',
          isPlaceholderData && 'pointer-events-none opacity-60',
        )}
      >
        <VacancyList vacancies={data.items} label="Вакансії" />
      </div>
      <Pagination page={page} pages={data.pages} getHref={getHref} />
    </>
  )
}
