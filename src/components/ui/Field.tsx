import { useId, type ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { controlFrameClass } from './variants'

/** Атрибути, які Field передає своєму контролу (input/select). */
export type FieldControlProps = {
  id: string
  'aria-invalid': true | undefined
  'aria-describedby': string | undefined
}

type FieldProps = {
  label: string
  /** У макеті підписів немає: за замовчуванням підпис лише для скрінрідера. */
  hideLabel?: boolean
  error?: string
  className?: string
  /** Вміст рамки. Отримує id і aria-атрибути, які треба покласти на сам контрол. */
  children: (control: FieldControlProps) => ReactNode
}

/**
 * Обв'язка поля форми в одному місці: id, підпис, рамка 44px (з фокусом і станом помилки),
 * текст помилки й зв'язок помилки з контролом (aria-invalid, aria-describedby).
 * TextField і Select описують лише свій контрол.
 */
export function Field({ label, hideLabel = true, error, className, children }: FieldProps) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className={cn('flex min-w-0 flex-col gap-1', className)}>
      <label htmlFor={id} className={cn('text-caption text-fg-muted', hideLabel && 'sr-only')}>
        {label}
      </label>
      <div className={controlFrameClass(Boolean(error))}>
        {children({
          id,
          'aria-invalid': error ? true : undefined,
          'aria-describedby': error ? errorId : undefined,
        })}
      </div>
      {error && (
        <p id={errorId} className="m-0 text-caption text-danger-fg">
          {error}
        </p>
      )}
    </div>
  )
}
