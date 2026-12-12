import type { Vacancy } from '@/api/types'
import { Icon } from '@/components/Icon'
import {
  Badge,
  BadgeGroup,
  CompanyLogo,
  Divider,
  FavoriteToggle,
  Heading,
  Surface,
  Tag,
  TagList,
  Text,
} from '@/components/ui'
import { formatDate, formatLocation, formatSalary, splitParagraphs } from '@/lib/format'
import { useToggleFavorite } from '@/state'
import { VacancyFact } from './VacancyFact'

/**
 * Деталі вакансії за макетом (Vacancy details — Desktop 1280 / Mobile 375):
 *   шапка [логотип | назва, компанія, бейджі | «Зберегти»] → розділювач → факти → теги →
 *   розділювач → опис. На mobile шапка колонкою, «Зберегти» на всю ширину, факти колонкою.
 */
export function VacancyDetails({ vacancy }: { vacancy: Vacancy }) {
  const { isFavorite, toggle } = useToggleFavorite(vacancy)
  const { title, company, city, remote, salary, tags, description, publishedAt, isHot, isClosed } =
    vacancy
  const location = formatLocation(city, remote)
  const salaryText = formatSalary(salary)
  const paragraphs = splitParagraphs(description)

  return (
    <Surface as="article" variant="details" className="flex flex-col gap-5 md:gap-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between md:gap-5">
        <div className="flex min-w-0 gap-4">
          <CompanyLogo name={company.name} src={company.logo} size="details" dimmed={isClosed} />
          <div className="flex min-w-0 flex-col gap-1.5">
            <Heading level={1} variant="heading-lg" className="md:text-heading-xl">
              {title}
            </Heading>
            <Text variant="body-sm-plus" color="fg-muted" className="md:text-body-md">
              {company.name}
            </Text>
            {(isHot || isClosed) && (
              <BadgeGroup>
                {isHot && (
                  <Badge variant="hot" size="lg">
                    Гаряча
                  </Badge>
                )}
                {isClosed && (
                  <Badge variant="closed" size="lg">
                    Вакансію закрито
                  </Badge>
                )}
              </BadgeGroup>
            )}
          </div>
        </div>
        <FavoriteToggle active={isFavorite} onClick={toggle} />
      </header>

      <Divider />

      <dl className="m-0 flex flex-col gap-4 md:flex-row md:flex-wrap md:gap-x-12 md:gap-y-4">
        <VacancyFact
          label="Місто"
          icon={<Icon name="map-pin" className="flex-none" />}
          muted={!location}
        >
          {location ?? 'Не вказано'}
        </VacancyFact>
        <VacancyFact label="Зарплата" muted={!salaryText}>
          {salaryText ?? 'Не вказано'}
        </VacancyFact>
        <VacancyFact label="Опубліковано">
          <time dateTime={publishedAt}>{formatDate(publishedAt)}</time>
        </VacancyFact>
      </dl>

      {tags.length > 0 && (
        <TagList aria-label="Навички">
          {tags.map((tag) => (
            <Tag key={tag}>{tag}</Tag>
          ))}
        </TagList>
      )}

      <Divider />

      <section className="flex max-w-text flex-col gap-3" aria-labelledby="vacancy-description">
        <Heading level={2} id="vacancy-description">
          Опис вакансії
        </Heading>
        {paragraphs.map((paragraph, i) => (
          <Text key={i} variant="body-lg">
            {paragraph}
          </Text>
        ))}
      </section>
    </Surface>
  )
}
