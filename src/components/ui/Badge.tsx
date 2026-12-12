import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'

import { cn } from '@/lib/cn'

const badgeVariants = cva(
  'inline-flex flex-none items-center rounded-pill px-2.5 py-0.5 whitespace-nowrap',
  {
    variants: {
      /** «Гаряча» / «Вакансію закрито». */
      variant: {
        hot: 'bg-hot-bg text-hot-fg',
        closed: 'bg-closed-bg text-closed-fg',
      },
      /** sm — у картці (20px), lg — на деталях (24px). */
      size: {
        sm: 'text-badge',
        lg: 'text-badge-lg',
      },
    },
    defaultVariants: { size: 'sm' },
  },
)

type BadgeProps = HTMLAttributes<HTMLSpanElement> &
  VariantProps<typeof badgeVariants> & {
    variant: 'hot' | 'closed'
  }

export function Badge({ variant, size, className, ...rest }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, size }), className)} {...rest} />
}

/** Ряд бейджів із проміжком 8px. */
export function BadgeGroup({ className, ...rest }: HTMLAttributes<HTMLElement>) {
  return <div className={cn('flex flex-wrap gap-2', className)} {...rest} />
}
