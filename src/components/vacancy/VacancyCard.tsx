import { Link } from 'react-router'
import type { Vacancy } from '@/api/types'
import { Icon } from '@/components/Icon'
import { CompanyLogo, FavoriteButton, Surface, Tag, TagList, Text } from '@/components/ui'
import type { FromState } from '@/lib/backLink'
import { cn } from '@/lib/cn'
import { formatLocation, formatRelativeDate, formatSalary } from '@/lib/format'
import { useToggleFavorite } from '@/state'
import { VacancyBadges } from './VacancyBadges'

/*
 * Розкладка з макета — звичайна сітка з 3 колонок [логотип | зміст | ♡], без display: contents.
 *
 *   mobile:  [лого][заголовок][♡]      desktop:  [лого][заголовок      ][♡  ]
 *            [деталі ──────────]                 [    ][деталі         ][дата]
 *            [дата ────────────]
 *
 * Деталі — бейджі (лише mobile), локація й зарплата, теги. На desktop бейджі стоять поруч із назвою,
 * тож VacancyBadges рендериться двічі; прихована копія — display: none, скрінрідер читає один раз.
 */

type VacancyCardProps = {
  vacancy: Vacancy
  /** Адреса, куди поверне «назад» з деталей (поточна сторінка списку з фільтрами). */
  from?: string
  /** Рівень заголовка в структурі сторінки (під h1 сторінки — h2). */
  headingLevel?: 2 | 3
}

export function VacancyCard({ vacancy, from, headingLevel = 2 }: VacancyCardProps) {
  const { isFavorite, toggle } = useToggleFavorite(vacancy)
  const { id, title, company, city, remote, salary, tags, publishedAt, isHot, isClosed } = vacancy
  const location = formatLocation(city, remote)
  const salaryText = formatSalary(salary)
  const hasDetails = isHot || isClosed || location || salaryText || tags.length > 0
  const TitleTag = `h${headingLevel}` as const

  return (
    <Surface
      as="article"
      variant="card"
      className="relative grid grid-cols-[auto_minmax(0,1fr)_auto] gap-3 has-[a:hover]:border-border-strong md:gap-x-4 md:gap-y-2"
    >
      <CompanyLogo
        name={company.name}
        src={company.logo}
        dimmed={isClosed}
        className="col-start-1 row-start-1 md:row-span-2"
      />

      {/* Заголовок: назва (+ бейджі на desktop) і компанія */}
      <div className="col-start-2 row-start-1 flex min-w-0 flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <TitleTag className="m-0 text-title-md wrap-anywhere md:text-title-lg">
            <Link
              to={`/vacancies/${id}`}
              state={from ? ({ from } satisfies FromState) : undefined}
              className={cn(
                'hover:underline',
                isClosed ? 'text-fg-muted hover:text-fg' : 'text-link hover:text-link-hover',
                // Уся картка клікабельна: псевдоелемент посилання розтягується на неї
                'after:absolute after:inset-0 after:rounded-2xl after:content-[""] md:after:rounded-xl',
                'focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-focus',
              )}
            >
              {title}
            </Link>
          </TitleTag>
          <VacancyBadges isHot={isHot} isClosed={isClosed} className="hidden md:flex" />
        </div>
        <Text variant="body-sm" color="fg-muted">
          {company.name}
        </Text>
      </div>

      {/* Над розтягнутим посиланням картки */}
      <div className="relative z-10 col-start-3 row-start-1 justify-self-end">
        <FavoriteButton active={isFavorite} vacancyTitle={title} onClick={toggle} />
      </div>

      {hasDetails && (
        <div className="col-span-full flex min-w-0 flex-col gap-3 md:col-span-1 md:col-start-2 md:row-start-2 md:gap-2">
          <VacancyBadges isHot={isHot} isClosed={isClosed} className="md:hidden" />
          {(location || salaryText) && (
            <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center md:gap-x-5 md:gap-y-1">
              {location && (
                <Text as="span" variant="body-sm" className="flex items-center gap-1">
                  <Icon name="map-pin" className="flex-none" />
                  {location}
                </Text>
              )}
              {salaryText && (
                <Text as="span" variant="emphasis" color={isClosed ? 'fg-muted' : 'fg'}>
                  {salaryText}
                </Text>
              )}
            </div>
          )}
          {tags.length > 0 && (
            <TagList aria-label="Навички">
              {tags.map((tag) => (
                <Tag key={tag}>{tag}</Tag>
              ))}
            </TagList>
          )}
        </div>
      )}

      <Text
        as="time"
        variant="meta"
        color="fg-subtle"
        dateTime={publishedAt}
        className="col-span-full whitespace-nowrap md:col-span-1 md:col-start-3 md:row-start-2 md:self-end md:text-right"
      >
        {formatRelativeDate(publishedAt)}
      </Text>
    </Surface>
  )
}
