import type { ButtonHTMLAttributes, ReactNode } from 'react'

import { cn } from '@/lib/cn'

type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label'> & {
  /** Обов'язковий текст для скрінрідера: у кнопки немає видимого підпису. */
  label: string
  children: ReactNode
}

/** Квадратна кнопка 44×44 з іконкою: сердечко, стрілки пагінації. */
export function IconButton({ label, type = 'button', className, ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'relative inline-grid size-11 flex-none place-items-center rounded-md border-0 bg-transparent p-0 text-icon',
        'transition-colors duration-150 ease-standard hover:enabled:bg-surface-muted',
        'disabled:cursor-not-allowed disabled:opacity-35',
        className,
      )}
      {...rest}
    />
  )
}
