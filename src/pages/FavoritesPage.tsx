import { Icon } from '@/components/Icon'
import { PageHeader, PageLayout } from '@/components/layout/PageLayout'
import { BackLink, Button, ButtonLink, Heading, StateMessage, Text } from '@/components/ui'
import { VacancyList, VacancyListSkeleton } from '@/components/vacancy/VacancyList'
import { pluralize } from '@/lib/format'
import { useFavoriteVacancies } from '@/state'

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
  const {
    data,
    isPending,
    isError,
    refetch,
    isRefetching,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useFavoriteVacancies()

  const count = data?.favorites.length ?? 0

  const loadMore = (
    <Button
      variant="secondary"
      onClick={() => fetchNextPage()}
      isLoading={isFetchingNextPage}
      aria-describedby="favorites-progress"
    >
      Завантажити більше
    </Button>
  )

  const loadMoreError = isFetchNextPageError && !isFetchingNextPage && (
    <Text role="alert" variant="body-sm" color="danger-fg">
      Не вдалося завантажити наступні вакансії. Спробуйте ще раз.
    </Text>
  )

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

      {isPending ? (
        <VacancyListSkeleton />
      ) : isError && !data ? (
        <StateMessage
          tone="error"
          icon={<Icon name="search" />}
          title="Не вдалося завантажити збережені вакансії"
          description="Перевірте з'єднання з інтернетом і спробуйте ще раз."
          action={
            <Button onClick={() => refetch()} isLoading={isRefetching}>
              Спробувати ще раз
            </Button>
          }
        />
      ) : count === 0 && hasNextPage ? (
        // Переглянули не все: збережені можуть бути далі
        <StateMessage
          icon={<Icon name="heart" />}
          title="У переглянутих вакансіях збережених немає"
          description={
            <span id="favorites-progress">
              {scannedText(data!.scanned, data!.total)}. Завантажте більше, щоб шукати далі.
            </span>
          }
          action={
            <div className="flex flex-col items-center gap-2">
              {loadMore}
              {loadMoreError}
            </div>
          }
        />
      ) : count === 0 ? (
        <StateMessage
          icon={<Icon name="heart" />}
          title="Тут поки порожньо"
          description="Натисніть на сердечко біля вакансії, щоб зберегти її й повернутися до неї пізніше."
          action={<ButtonLink to="/">Перейти до вакансій</ButtonLink>}
        />
      ) : (
        <>
          <VacancyList vacancies={data!.favorites} label="Збережені вакансії" />
          {hasNextPage && (
            <div className="flex flex-col items-center gap-3">
              <Text id="favorites-progress" variant="body-sm" color="fg-muted" aria-live="polite">
                {scannedText(data!.scanned, data!.total)}
              </Text>
              {loadMore}
              {loadMoreError}
            </div>
          )}
        </>
      )}
    </PageLayout>
  )
}
