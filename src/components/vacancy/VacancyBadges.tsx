import { Badge, BadgeGroup } from '@/components/ui'

type VacancyBadgesProps = {
  isHot: boolean
  isClosed: boolean
  /** sm — у картці, lg — на деталях. */
  size?: 'sm' | 'lg'
  className?: string
}

/** Бейджі вакансії «Гаряча» / «Вакансію закрито». Нічого не рендерить, якщо їх немає. */
export function VacancyBadges({ isHot, isClosed, size = 'sm', className }: VacancyBadgesProps) {
  if (!isHot && !isClosed) return null
  return (
    <BadgeGroup className={className}>
      {isHot && (
        <Badge variant="hot" size={size}>
          Гаряча
        </Badge>
      )}
      {isClosed && (
        <Badge variant="closed" size={size}>
          Вакансію закрито
        </Badge>
      )}
    </BadgeGroup>
  )
}
