import { cva } from 'class-variance-authority'
import { cn } from '@/lib/cn'

/*
 * Набори класів, спільні для кількох компонентів. Окремо від компонентів,
 * щоб не ламати fast refresh.
 */

export const buttonVariants = cva(
  [
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-transparent px-6',
    'text-label whitespace-nowrap no-underline transition-colors duration-150 ease-standard',
    'disabled:cursor-not-allowed disabled:opacity-50',
  ],
  {
    variants: {
      /** primary — «Знайти» (акцентна), secondary — біла з обведенням. */
      variant: {
        primary:
          'bg-accent text-fg-on-accent hover:text-fg-on-accent hover:not-disabled:bg-accent-hover active:not-disabled:bg-accent-active',
        secondary:
          'border-border bg-surface text-fg hover:text-fg hover:not-disabled:border-border-strong',
      },
      fullWidth: {
        true: 'w-full',
        false: 'w-auto',
      },
    },
    defaultVariants: { variant: 'primary', fullWidth: false },
  },
)

/**
 * Біла картка з обведенням. Радіус і відступи з макета, mobile → desktop:
 *   card    — картка вакансії: 20 → 16 радіус, 16/12/16/16 → 20/16/20/24 відступи;
 *   details — сторінка деталей: 20 → 16 радіус, 20 → 32 відступи;
 *   plain   — лише рамка й радіус картки, відступи задає власник.
 */
export const surfaceVariants = cva('rounded-2xl border border-border bg-surface md:rounded-xl', {
  variants: {
    variant: {
      card: 'p-4 pr-3 md:py-5 md:pr-4 md:pl-6',
      details: 'p-5 md:p-8',
      plain: '',
    },
  },
  defaultVariants: { variant: 'card' },
})

/** Рамка поля: input і select (44px, обведення, радіус 10). Фокус — на рамці. */
export function controlFrameClass(invalid: boolean) {
  return cn(
    'relative flex h-11 w-full items-center gap-2 rounded-md border bg-surface px-3 text-fg',
    'transition-colors duration-150 ease-standard',
    'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus',
    invalid ? 'border-danger-fg' : 'border-border hover:border-border-strong',
  )
}

/** Голий input/select усередині рамки. */
export const bareControlClass =
  'h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-body text-inherit outline-none focus-visible:outline-none'
