import type { HTMLAttributes } from 'react'

import { cn } from '@/lib/cn'

/** Тег технології/навички: «React», «HTML». */
export function Tag({ className, ...rest }: HTMLAttributes<HTMLLIElement>) {
  return (
    <li
      className={cn(
        'inline-flex items-center rounded-pill bg-surface-muted px-2 py-1 text-body-sm whitespace-nowrap text-fg',
        className,
      )}
      {...rest}
    />
  )
}

/** Список тегів з перенесенням. Діти — `<Tag>`. */
export function TagList({ className, ...rest }: HTMLAttributes<HTMLUListElement>) {
  return <ul className={cn('m-0 flex list-none flex-wrap gap-2 p-0', className)} {...rest} />
}
