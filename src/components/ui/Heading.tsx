import type { HTMLAttributes } from 'react'

import { cn } from '@/lib/cn'

import { type TextColor, textColors, type TextVariant, textVariants } from './types'

type HeadingLevel = 1 | 2 | 3 | 4

type HeadingProps = HTMLAttributes<HTMLHeadingElement> & {
  /** Рівень у структурі документа (h1–h4). Не впливає на вигляд. */
  level?: HeadingLevel
  /** Вигляд. За замовчуванням залежить від рівня. Адаптив — через className (`md:text-heading-xl`). */
  variant?: TextVariant
  color?: TextColor
}

const defaultVariant: Record<HeadingLevel, TextVariant> = {
  1: 'heading-xl', // «Знайдено N вакансій»
  2: 'heading-md', // «Опис вакансії»
  3: 'title-lg',
  4: 'title-md',
}

export function Heading({ level = 1, variant, color = 'fg', className, ...rest }: HeadingProps) {
  const Tag = `h${level}` as const
  return (
    <Tag
      className={cn(
        'm-0 wrap-anywhere',
        textVariants[variant ?? defaultVariant[level]],
        textColors[color],
        className,
      )}
      {...rest}
    />
  )
}
