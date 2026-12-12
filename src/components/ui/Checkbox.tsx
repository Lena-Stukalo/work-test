import type { ComponentProps, ReactNode } from 'react'

import { cn } from '@/lib/cn'

/** ComponentProps включає `ref` (React 19): працює з `register()` з React Hook Form. */
type CheckboxProps = Omit<ComponentProps<'input'>, 'type'> & {
  children: ReactNode
}

/**
 * Чекбокс із підписом: «Віддалено». Справжній input лежить прозорим поверх квадрата:
 * клік, клавіатура й скрінрідери працюють нативно.
 */
export function Checkbox({ children, className, ...inputProps }: CheckboxProps) {
  return (
    <label
      className={cn(
        'group relative inline-flex min-h-11 flex-none cursor-pointer items-center gap-2 text-body text-fg select-none',
        className,
      )}
    >
      <input
        type="checkbox"
        className="peer absolute top-1/2 left-0 m-0 size-5 -translate-y-1/2 cursor-[inherit] opacity-0"
        {...inputProps}
      />
      <span
        aria-hidden
        className={cn(
          'inline-grid size-5 flex-none place-items-center rounded-sm border border-border bg-surface text-fg-on-accent',
          'transition-colors duration-150 ease-standard group-hover:border-border-strong',
          // (не з макета) Відмічений стан: акцентний колір, як у кнопки «Знайти»
          'peer-checked:border-accent peer-checked:bg-accent',
          'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus',
          'peer-disabled:opacity-50',
        )}
      >
        {/* Галочки в макеті немає: мінімальна, у стилі іконок макета */}
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          aria-hidden
          className="invisible group-has-checked:visible"
        >
          <path
            d="M2.5 6.25 5 8.75l4.5-5.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {children}
    </label>
  )
}
