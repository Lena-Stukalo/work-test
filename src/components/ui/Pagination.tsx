import { Link } from 'react-router'

import { Icon } from '@/components/Icon'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { cn } from '@/lib/cn'
import { media } from '@/lib/media'

import { getPaginationRange } from './paginationRange'

type PaginationProps = {
  page: number
  pages: number
  /** Адреса сторінки: пагінація — це посилання, стан живе в URL. */
  getHref: (page: number) => string
  className?: string
}

const item = 'inline-grid size-11 place-items-center rounded-md text-body text-fg'

const linkClass = cn(
  item,
  'transition-colors duration-150 ease-standard hover:bg-surface hover:text-fg',
  'aria-[current=page]:bg-surface aria-[current=page]:shadow-[inset_0_0_0_2px_var(--color-border-strong)]',
)

/** Пагінація зі стрілками. Нічого не рендерить, якщо сторінка одна. */
export function Pagination({ page, pages, getHref, className }: PaginationProps) {
  // На mobile 7 кнопок + стрілки не влазять у 343px: лишаємо лише поточну сторінку
  const isDesktop = useMediaQuery(media.md)
  if (pages <= 1) return null

  const items = getPaginationRange(page, pages, isDesktop ? 1 : 0)
  const compact = items.length + 2 > 6

  const arrow = (target: number, dir: 'prev' | 'next') => {
    const label = dir === 'prev' ? 'Попередня сторінка' : 'Наступна сторінка'
    const icon = <Icon name={dir === 'prev' ? 'arrow-left' : 'arrow-right'} />
    return target >= 1 && target <= pages ? (
      <Link to={getHref(target)} aria-label={label} rel={dir} className={linkClass}>
        {icon}
      </Link>
    ) : (
      <span aria-hidden className={cn(item, 'opacity-35')}>
        {icon}
      </span>
    )
  }

  return (
    <nav aria-label="Сторінки" className={className}>
      <ul
        className={cn(
          'm-0 flex list-none items-center justify-center p-0',
          compact ? 'gap-1' : 'gap-2',
        )}
      >
        <li>{arrow(page - 1, 'prev')}</li>
        {items.map((value) =>
          typeof value === 'number' ? (
            <li key={value}>
              <Link
                to={getHref(value)}
                aria-label={`Сторінка ${value}`}
                aria-current={value === page ? 'page' : undefined}
                className={linkClass}
              >
                {value}
              </Link>
            </li>
          ) : (
            <li key={value} aria-hidden>
              <span className={cn(item, 'w-auto min-w-4 text-fg-muted')}>…</span>
            </li>
          ),
        )}
        <li>{arrow(page + 1, 'next')}</li>
      </ul>
    </nav>
  )
}
