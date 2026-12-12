import { Icon } from '@/components/Icon'
import { PageLayout } from '@/components/layout/PageLayout'
import { ButtonLink, StateMessage } from '@/components/ui'

export function NotFoundPage() {
  return (
    <PageLayout>
      <title>Сторінку не знайдено · Вакансії</title>
      <StateMessage
        icon={<Icon name="search" />}
        title="Сторінку не знайдено"
        description="Можливо, посилання застаріло або в адресі помилка."
        action={<ButtonLink to="/">До списку вакансій</ButtonLink>}
      />
    </PageLayout>
  )
}
