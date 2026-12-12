import { Link, type LinkProps } from 'react-router'

import { Icon } from '@/components/Icon'
import { cn } from '@/lib/cn'

/** «← До списку вакансій». */
export function BackLink({ children, className, ...rest }: LinkProps) {
  return (
    <Link
      className={cn(
        'inline-flex items-center gap-1.5 self-start text-label-sm text-link hover:text-link-hover',
        className,
      )}
      {...rest}
    >
      <Icon name="arrow-left" size={20} />
      {children}
    </Link>
  )
}
