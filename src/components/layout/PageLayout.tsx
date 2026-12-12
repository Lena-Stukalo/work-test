import type { HTMLAttributes } from 'react'

import { cn } from '@/lib/cn'

type PageLayoutProps = HTMLAttributes<HTMLElement> & {
  /** page — 24 між блоками; details — 16 → 24 (сторінка деталей). */
  gap?: 'page' | 'details'
}

/**
 * Контейнер сторінки: 1200px контенту, відступи 24/16 → 40.
 * box-content: max-width стосується контенту, відступи додаються ззовні (як у макеті).
 */
export function PageLayout({ gap = 'page', className, ...rest }: PageLayoutProps) {
  return (
    <main
      className={cn(
        'mx-auto box-content flex max-w-page flex-col px-4 py-6 md:p-10',
        gap === 'details' ? 'gap-4 md:gap-6' : 'gap-6',
        className,
      )}
      {...rest}
    />
  )
}

/** Рядок заголовка сторінки: заголовок зліва, дія справа (переноситься на mobile). */
export function PageHeader({ className, ...rest }: HTMLAttributes<HTMLElement>) {
  return (
    <header
      className={cn('flex flex-wrap items-center justify-between gap-x-4 gap-y-2', className)}
      {...rest}
    />
  )
}
