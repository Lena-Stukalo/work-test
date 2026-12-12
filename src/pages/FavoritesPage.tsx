import { Icon } from '@/components/Icon'
import { PageHeader, PageLayout } from '@/components/layout/PageLayout'
import {
  BackLink,
  Button,
  ButtonLink,
  Heading,
  QueryErrorState,
  StateMessage,
  Text,
} from '@/components/ui'
import { VacancyList, VacancyListSkeleton } from '@/components/vacancy/VacancyList'
import { pluralize } from '@/lib/format'
import { useFavoriteVacancies } from '@/state'

type FavoritesQuery = ReturnType<typeof useFavoriteVacancies>

/** «Переглянуто 20 з 41 вакансії». Після «з» — родовий відмінок. */
function scannedText(scanned: number, total: number) {
  return `Переглянуто ${scanned} з ${total} ${pluralize(total, ['вакансії', 'вакансій', 'вакансій'])}`
}

/**
 * Збережені вакансії. Окремого макета немає: розкладка й компоненти — як у списку пошуку.
 *
 * API не вміє віддавати лише збережені, тож список вакансій переглядається порціями
 * по 2 сторінки (useInfiniteQuery): перша порція одразу, далі — «Завантажити більше»,
 * поки сторінки не закінчаться.
 */
export function FavoritesPage() {
  const favorites = useFavoriteVacancies()
  const count = favorites.data?.favorites.length ?? 0

  return (
    <PageLayout>
      <title>Збережені вакансії · Вакансії</title>
      <BackLink to="/">До списку вакансій</BackLink>

      <PageHeader>
        <Heading level={1}>Збережені вакансії</Heading>
        {count > 0 && (
          <Text color="fg-muted" aria-live="polite">
            {count} {pluralize(count, ['вакансія', 'вакансії', 'вакансій'])}
          </Text>
        )}
      </PageHeader>

      <FavoritesContent query={favorites} />
    </PageLayout>
  )
}

/** Що показати під заголовком: стан за станом, ранніми return. */
function FavoritesContent({ query }: { query: FavoritesQuery }) {
  const { data, isPending, refetch, isRefetching, hasNextPage } = query

  if (isPending) return <VacancyListSkeleton />

  // Не pending і без даних — перше завантаження впало
  if (!data) {
    return (
      <QueryErrorState
        title="Не вдалося завантажити збережені вакансії"
        onRetry={() => refetch()}
        isRetrying={isRefetching}
      />
    )
  }

  const { favorites, scanned, total } = data

  if (favorites.length === 0 && hasNextPage) {
    // Переглянули не все: збережені можуть бути далі
    return (
      <StateMessage
        icon={<Icon name="heart" />}
        title="У переглянутих вакансіях збережених немає"
        description={
          <span id="favorites-progress">
            {scannedText(scanned, total)}. Завантажте більше, щоб шукати далі.
          </span>
        }
        action={<LoadMore query={query} />}
      />
    )
  }

  if (favorites.length === 0) {
    return (
      <StateMessage
        icon={<Icon name="heart" />}
        title="Тут поки порожньо"
        description="Натисніть на сердечко біля вакансії, щоб зберегти її й повернутися до неї пізніше."
        action={<ButtonLink to="/">Перейти до вакансій</ButtonLink>}
      />
    )
  }

  return (
    <>
      <VacancyList vacancies={favorites} label="Збережені вакансії" />
      {hasNextPage && (
        <div className="flex flex-col items-center gap-3">
          <Text id="favorites-progress" variant="body-sm" color="fg-muted" aria-live="polite">
            {scannedText(scanned, total)}
          </Text>
          <LoadMore query={query} />
        </div>
      )}
    </>
  )
}

/** «Завантажити більше» з лоадером і помилкою наступної порції. */
function LoadMore({ query }: { query: FavoritesQuery }) {
  const { fetchNextPage, isFetchingNextPage, isFetchNextPageError } = query
  return (
    <div className="flex flex-col items-center gap-2">
      <Button
        variant="secondary"
        onClick={() => fetchNextPage()}
        isLoading={isFetchingNextPage}
        aria-describedby="favorites-progress"
      >
        Завантажити більше
      </Button>
      {isFetchNextPageError && !isFetchingNextPage && (
        <Text role="alert" variant="body-sm" color="danger-fg">
          Не вдалося завантажити наступні вакансії. Спробуйте ще раз.
        </Text>
      )}
    </div>
  )
}
