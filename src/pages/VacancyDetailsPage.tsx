import { useLocation, useParams } from 'react-router'
import { ApiError } from '@/api/client'
import { Icon } from '@/components/Icon'
import { PageLayout } from '@/components/layout/PageLayout'
import { BackLink, Button, ButtonLink, StateMessage } from '@/components/ui'
import { VacancyDetails } from '@/components/vacancy/VacancyDetails'
import { VacancyDetailsSkeleton } from '@/components/vacancy/VacancyDetailsSkeleton'
import { getBackLink } from '@/lib/backLink'
import { useVacancy } from '@/state'

/** Id з URL: лише додатне ціле, інакше null (тоді запит не робимо — одразу «не знайдено»). */
function parseId(value: string | undefined): number | null {
  const id = Number(value)
  return Number.isInteger(id) && id > 0 ? id : null
}

export function VacancyDetailsPage() {
  const params = useParams()
  const location = useLocation()
  const id = parseId(params.id)
  const back = getBackLink(location.state)
  // Хук викликається завжди (правила хуків); для некоректного id запит вимкнено (enabled)
  const { data: vacancy, isPending, isError, error, refetch, isRefetching } = useVacancy(id ?? 0)

  const notFound = id === null || (error instanceof ApiError && error.isNotFound)

  return (
    <PageLayout gap="details">
      <title>{vacancy ? `${vacancy.title} · ${vacancy.company.name}` : 'Вакансія'}</title>
      <BackLink to={back.to}>{back.label}</BackLink>

      {notFound ? (
        <StateMessage
          icon={<Icon name="search" />}
          title="Вакансію не знайдено"
          description="Можливо, її видалили або в посиланні помилка."
          action={<ButtonLink to={back.to}>{back.label}</ButtonLink>}
        />
      ) : vacancy ? (
        <VacancyDetails vacancy={vacancy} />
      ) : isError ? (
        <StateMessage
          tone="error"
          icon={<Icon name="search" />}
          title="Не вдалося завантажити вакансію"
          description="Перевірте з'єднання з інтернетом і спробуйте ще раз."
          action={
            <Button onClick={() => refetch()} isLoading={isRefetching}>
              Спробувати ще раз
            </Button>
          }
        />
      ) : isPending ? (
        <VacancyDetailsSkeleton />
      ) : null}
    </PageLayout>
  )
}
