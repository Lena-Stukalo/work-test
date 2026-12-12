import type { VariantProps } from 'class-variance-authority'
import type { ElementType, HTMLAttributes } from 'react'

import { cn } from '@/lib/cn'

import { surfaceVariants } from './variants'

type SurfaceProps = HTMLAttributes<HTMLElement> &
  VariantProps<typeof surfaceVariants> & {
    as?: ElementType
  }

export function Surface({ as: Component = 'div', variant, className, ...rest }: SurfaceProps) {
  return <Component className={cn(surfaceVariants({ variant }), className)} {...rest} />
}
