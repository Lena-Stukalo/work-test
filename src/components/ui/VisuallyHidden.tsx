import type { ElementType, HTMLAttributes } from 'react'

type VisuallyHiddenProps = HTMLAttributes<HTMLElement> & { as?: ElementType }

/** Текст лише для скрінрідерів. */
export function VisuallyHidden({ as: Component = 'span', ...rest }: VisuallyHiddenProps) {
  return <Component className="sr-only" {...rest} />
}
