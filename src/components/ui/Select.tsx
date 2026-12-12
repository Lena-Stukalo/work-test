import { useId, type ComponentProps, type ReactNode } from 'react'
import { Icon } from '@/components/Icon'
import { cn } from '@/lib/cn'
import { Field } from './Field'
import { bareControlClass, controlFrameClass } from './variants'

/** ComponentProps включає `ref` (React 19): працює з `register()` з React Hook Form. */
type SelectProps = Omit<ComponentProps<'select'>, 'id'> & {
  label: string
  hideLabel?: boolean
  error?: string
  className?: string
  children: ReactNode
}

/** Нативний select у стилі макета: «Усі міста». Нативний — для доступності й мобільних. */
export function Select({
  label,
  hideLabel = true,
  error,
  className,
  children,
  ...selectProps
}: SelectProps) {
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
        <select
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          // Select розтягнуто на всю рамку, щоб клік по шеврону теж відкривав список;
          // праворуч місце під шеврон: 12 + 24 + 8 = 44px
          className={cn(
            bareControlClass,
            'absolute inset-0 w-full cursor-pointer appearance-none rounded-md pr-11 pl-3 text-ellipsis',
          )}
          {...selectProps}
        >
          {children}
        </select>
        <Icon name="chevron-down" className="pointer-events-none relative ml-auto text-icon" />
      </div>
    </Field>
  )
}
