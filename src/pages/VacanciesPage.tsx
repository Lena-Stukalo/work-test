import { Navigate, useLocation, useSearchParams } from 'react-router'
import { ApiError } from '@/api/client'
import { Icon } from '@/components/Icon'
import { FavoritesLink } from '@/components/favorites/FavoritesLink'
import { PageHeader, PageLayout } from '@/components/layout/PageLayout'
import { Button, Heading, Pagination, Skeleton, StateMessage } from '@/components/ui'
import { VacancyFilters } from '@/components/vacancy/VacancyFilters'
import { VacancyList, VacancyListSkeleton } from '@/components/vacancy/VacancyList'
import { useScrollToTop } from '@/hooks/useScrollToTop'
import { cn } from '@/lib/cn'
import { pluralize } from '@/lib/format'
import { hrefWithPage, parsePage } from '@/lib/searchParams'
import {
  filtersToSearchParams,
  hasActiveFilters,
  parseFilters,
  toVacanciesQuery,
  type VacancyFilters as Filters,
} from '@/lib/vacancyFilters'
import { useCities, useVacancies } from '@/state'

/** «Знайдено 1 вакансію», «Знайдено 3 вакансії», «Знайдено 40 вакансій». */
function foundTitle(total: number) {
  return `Знайдено ${total} ${pluralize(total, ['вакансію', 'вакансії', 'вакансій'])}`
}

/**
 * Список вакансій із пошуком, фільтрами й пагінацією.
 * Стан (фільтри, сторінка) — в URL; дані — TanStack Query (useVacancies, useCities).
 */
export function VacanciesPage() {
  const { pathname } = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = parseFilters(searchParams)
  const page = parsePage(searchParams.get('page'))
  const filtersActive = hasActiveFilters(filters)
  // Зміна ключа перемальовує форму з новими значеннями (кнопка «Назад», скидання)
  const filtersKey = filtersToSearchParams(filters).toString()

  const cities = useCities()
  const { data, isPending, isError, error, isPlaceholderData, refetch, isRefetching } =
    useVacancies({ ...toVacanciesQuery(filters), page })

  useScrollToTop(page)

  // Новий пошук — новий запис в історії й перша сторінка
  const applyFilters = (next: Filters) => setSearchParams(filtersToSearchParams(next))
  const resetFilters = () => setSearchParams(new URLSearchParams())
  const getHref = (target: number) => hrefWithPage(pathname, searchParams, target)

  // 422: API не прийняв параметри (наприклад, місто, якого немає)
  const fieldErrors = error instanceof ApiError && error.status === 422 ? error.fieldErrors : null

  // Сторінки більше немає (руками змінили URL або вакансій поменшало): ведемо на останню
  if (data && !isPlaceholderData && data.pages > 0 && page > data.pages) {
    return <Navigate to={getHref(data.pages)} replace />
  }

  const resetButton = (
    <Button variant="secondary" onClick={resetFilters}>
      Скинути фільтри
    </Button>
  )

  return (
    <PageLayout>
      <title>{filters.q ? `«${filters.q}» · Вакансії` : 'Вакансії'}</title>

      <PageHeader>
        {data ? (
          <Heading level={1} aria-live="polite">
            {foundTitle(data.total)}
          </Heading>
        ) : isPending ? (
          <>
            <h1 className="sr-only">Вакансії</h1>
            <Skeleton className="h-8.5 w-72 max-w-full" />
          </>
        ) : (
          // Помилка: кількості немає, але заголовок сторінки лишається
          <Heading level={1}>Вакансії</Heading>
        )}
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

      {isPending ? (
        <VacancyListSkeleton count={4} />
      ) : fieldErrors ? (
        <StateMessage
          tone="error"
          icon={<Icon name="search" />}
          title="Не вдалося застосувати фільтри"
          description={Object.values(fieldErrors).join('. ')}
          action={resetButton}
        />
      ) : isError && !data ? (
        <StateMessage
          tone="error"
          icon={<Icon name="search" />}
          title="Не вдалося завантажити вакансії"
          description="Перевірте з'єднання з інтернетом і спробуйте ще раз."
          action={
            <Button onClick={() => refetch()} isLoading={isRefetching}>
              Спробувати ще раз
            </Button>
          }
        />
      ) : data && data.total === 0 ? (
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
      ) : data ? (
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
      ) : null}
    </PageLayout>
  )
}
