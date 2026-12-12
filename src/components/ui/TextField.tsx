import { useId, type ComponentProps, type ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { Field } from './Field'
import { bareControlClass, controlFrameClass } from './variants'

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
  hideLabel = true,
  icon,
  error,
  className,
  ...inputProps
}: TextFieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  return (
    <Field
      id={id}
      label={label}
      hideLabel={hideLabel}
      error={error}
      errorId={errorId}
      className={className}
    >
      <div className={controlFrameClass(Boolean(error))}>
        {icon && <span className="inline-flex flex-none text-icon-muted">{icon}</span>}
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            bareControlClass,
            // Без стрілок у number-полі: значення вводиться з клавіатури
            '[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
          )}
          {...inputProps}
        />
      </div>
    </Field>
  )
}
