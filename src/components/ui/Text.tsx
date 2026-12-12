import type { ElementType, HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'
import { textColors, textVariants, type TextColor, type TextVariant } from './types'

type TextProps = HTMLAttributes<HTMLElement> & {
  /** HTML-елемент. За замовчуванням `p`. */
  as?: ElementType
  variant?: TextVariant
  color?: TextColor
  /** Обрізати одним рядком із «…». */
  truncate?: boolean
  /** Для <time>. */
  dateTime?: string
}

/**
 * Будь-який текст: `<Text variant="body-sm" color="fg-muted">`.
 * Адаптивний розмір — через className: `variant="title-md" className="md:text-title-lg"`.
 */
export function Text({
  as: Component = 'p',
  variant = 'body',
  color = 'fg',
  truncate = false,
  className,
  ...rest
}: TextProps) {
  return (
    <Component
      className={cn(
        'm-0',
        textVariants[variant],
        textColors[color],
        truncate && 'truncate',
        className,
      )}
      {...rest}
    />
  )
}
