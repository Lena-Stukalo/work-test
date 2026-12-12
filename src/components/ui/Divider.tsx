import { cn } from '@/lib/cn'

/** Горизонтальний розділювач 1px (сторінка деталей). */
export function Divider({ className }: { className?: string }) {
  return <hr className={cn('m-0 h-px w-full border-0 bg-divider', className)} />
}
