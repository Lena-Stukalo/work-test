import type { ComponentProps, ReactNode } from 'react'

import { cn } from '@/lib/cn'

import { Field } from './Field'
import { bareControlClass } from './variants'

/** ComponentProps включає `ref` (React 19): працює з `register()` з React Hook Form. */
type TextFieldProps = Omit<ComponentProps<'input'>, 'id'> & {
  label: string
  hideLabel?: boolean
  /** Іконка зліва (лупа в пошуку). */
  icon?: ReactNode
  error?: string
  className?: string
}

/** Текстове поле: «Посада або компанія», «Зарплата від». */
export function TextField({
  label,
  hideLabel,
  icon,
  error,
  className,
  ...inputProps
}: TextFieldProps) {
  return (
    <Field label={label} hideLabel={hideLabel} error={error} className={className}>
      {(control) => (
        <>
          {icon && <span className="inline-flex flex-none text-icon-muted">{icon}</span>}
          <input
            {...control}
            className={cn(
              bareControlClass,
              // Без стрілок у number-полі: значення вводиться з клавіатури
              '[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
            )}
            {...inputProps}
          />
        </>
      )}
    </Field>
  )
}
