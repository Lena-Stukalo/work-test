import { cn } from '@/lib/cn'

/**
 * Заглушка під час завантаження. Розмір — класами: `<Skeleton className="h-5 w-3/5" />`.
 * Декоративна: обгортка має сама повідомити про завантаження.
 */
export function Skeleton({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn('block h-4 w-full flex-none animate-pulse rounded-md bg-skeleton', className)}
    />
  )
}
