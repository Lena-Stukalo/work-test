import type { ButtonHTMLAttributes } from 'react'

import { cn } from '@/lib/cn'

import { FavoriteIcon } from './FavoriteIcon'

type FavoriteToggleProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  active: boolean
}

/** Кнопка «Зберегти / Збережено» на сторінці деталей. На mobile — на всю ширину. */
export function FavoriteToggle({
  active,
  type = 'button',
  className,
  ...rest
}: FavoriteToggleProps) {
  return (
    <button
      type={type}
      aria-pressed={active}
      className={cn(
        'inline-flex min-h-11.5 w-full flex-none items-center justify-center gap-2 rounded-md border',
        'py-2.5 pr-4.5 pl-4 text-label-sm whitespace-nowrap transition-colors duration-150 ease-standard md:w-auto',
        active
          ? 'border-accent bg-accent-soft text-accent'
          : 'border-border bg-surface text-fg hover:border-border-strong',
        className,
      )}
      {...rest}
    >
      <FavoriteIcon active={active} />
      {active ? 'Збережено' : 'Зберегти'}
    </button>
  )
}
