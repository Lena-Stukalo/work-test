import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type FieldProps = {
  id: string
  label: string
  /** У макеті підписів немає: за замовчуванням підпис лише для скрінрідера. */
  hideLabel: boolean
  error?: string
  errorId: string
  className?: string
  children: ReactNode
}

/** Обгортка поля: підпис + контрол + текст помилки. */
export function Field({ id, label, hideLabel, error, errorId, className, children }: FieldProps) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1', className)}>
      <label htmlFor={id} className={cn('text-caption text-fg-muted', hideLabel && 'sr-only')}>
        {label}
      </label>
      {children}
      {error && (
        <p id={errorId} className="m-0 text-caption text-danger-fg">
          {error}
        </p>
      )}
    </div>
  )
}
