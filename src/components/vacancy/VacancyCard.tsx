import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import type { Vacancy } from '@/api/types'
import { Icon } from '@/components/Icon'
import { Badge, CompanyLogo, FavoriteButton, Surface, Tag, TagList, Text } from '@/components/ui'
import { useToggleFavorite } from '@/state'
import type { FromState } from '@/lib/backLink'
import { cn } from '@/lib/cn'
import { formatLocation, formatRelativeDate, formatSalary } from '@/lib/format'

/*
 * Розкладка з макета:
 *   mobile  — шапка [логотип | назва+компанія | ♡], далі рядками: бейджі, локація, зарплата, теги, дата.
 *   desktop — [логотип | основна частина | ♡ і дата].
 * Одна сітка: на mobile обгортки «main», «meta», «aside» мають `display: contents`, і їхні діти стають
 * рядками сітки; на desktop обгортки — звичайні flex-колонки. Лише бейджі рендеряться двічі
 * (поруч із назвою на desktop і окремим рядком на mobile); прихована копія — display: none,
 * тож скрінрідер читає їх один раз.
 */

type VacancyCardProps = {
  vacancy: Vacancy
  /** Рівень заголовка в структурі сторінки (під h1 сторінки — h2). */
  headingLevel?: 2 | 3
}

export function VacancyCard({ vacancy, headingLevel = 2 }: VacancyCardProps) {
  const { isFavorite, toggle } = useToggleFavorite(vacancy)
  const routerLocation = useLocation()
  const { id, title, company, city, remote, salary, tags, publishedAt, isHot, isClosed } = vacancy
  const location = formatLocation(city, remote)
  const salaryText = formatSalary(salary)
  const TitleTag = `h${headingLevel}` as const

  const badges: ReactNode = (isHot || isClosed) && (
    <>
      {isHot && <Badge variant="hot">Гаряча</Badge>}
      {isClosed && <Badge variant="closed">Вакансію закрито</Badge>}
    </>
  )

  return (
    <Surface
      as="article"
      variant="card"
      className="relative grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 has-[a:hover]:border-border-strong md:gap-4"
    >
      <CompanyLogo
        name={company.name}
        src={company.logo}
        dimmed={isClosed}
        className="col-start-1 row-start-1"
      />

      {/* main */}
      <div className="contents md:col-start-2 md:row-start-1 md:flex md:min-w-0 md:flex-col md:gap-2">
        <div className="col-start-2 row-start-1 flex min-w-0 flex-col gap-0.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <TitleTag className="m-0 text-title-md wrap-anywhere md:text-title-lg">
              <Link
                to={`/vacancies/${id}`}
                // «Назад» на деталях поверне сюди ж: та сама сторінка й фільтри
                state={
                  { from: routerLocation.pathname + routerLocation.search } satisfies FromState
                }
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
            {badges && <span className="hidden md:flex md:flex-wrap md:gap-2">{badges}</span>}
          </div>
          <Text variant="body-sm" color="fg-muted">
            {company.name}
          </Text>
        </div>

        {badges && <div className="col-span-full flex flex-wrap gap-2 md:hidden">{badges}</div>}

        {(location || salaryText) && (
          /* meta */
          <div className="contents md:flex md:flex-wrap md:items-center md:gap-x-5 md:gap-y-1">
            {location && (
              <Text as="span" variant="body-sm" className="col-span-full flex items-center gap-1">
                <Icon name="map-pin" className="flex-none" />
                {location}
              </Text>
            )}
            {salaryText && (
              <Text
                as="span"
                variant="emphasis"
                color={isClosed ? 'fg-muted' : 'fg'}
                className="col-span-full"
              >
                {salaryText}
              </Text>
            )}
          </div>
        )}

        {tags.length > 0 && (
          <TagList aria-label="Навички" className="col-span-full">
            {tags.map((tag) => (
              <Tag key={tag}>{tag}</Tag>
            ))}
          </TagList>
        )}
      </div>

      {/* aside */}
      <div className="contents md:col-start-3 md:row-start-1 md:flex md:flex-col md:items-end md:justify-between md:gap-2 md:self-stretch">
        {/* Над розтягнутим посиланням картки */}
        <div className="relative z-10 col-start-3 row-start-1">
          <FavoriteButton active={isFavorite} vacancyTitle={title} onClick={toggle} />
        </div>
        <Text
          as="time"
          variant="meta"
          color="fg-subtle"
          dateTime={publishedAt}
          className="col-span-full whitespace-nowrap"
        >
          {formatRelativeDate(publishedAt)}
        </Text>
      </div>
    </Surface>
  )
}
