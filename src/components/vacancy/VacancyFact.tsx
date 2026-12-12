import type { ReactNode } from 'react'

import { Text } from '@/components/ui'

type VacancyFactProps = {
  label: string
  icon?: ReactNode
  children: ReactNode
  /** Значення відсутнє («Не вказано»): приглушений колір. */
  muted?: boolean
}

/**
 * Факт на сторінці деталей: підпис 13/18 і значення 15/22 (макет: fact, fact-label, fact-value).
 * Типографіка — на самих dt/dd, інакше рядок успадковує 24px від body і факт виходить вищим.
 */
export function VacancyFact({ label, icon, children, muted = false }: VacancyFactProps) {
  return (
    <div className="flex flex-col gap-0.5">
      <Text as="dt" variant="caption" color="fg-muted">
        {label}
      </Text>
      <Text
        as="dd"
        variant="emphasis"
        color={muted ? 'fg-muted' : 'fg'}
        className="m-0 flex items-center gap-1"
      >
        {icon}
        {children}
      </Text>
    </div>
  )
}
