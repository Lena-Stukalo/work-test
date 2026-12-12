import { Skeleton, Surface } from '@/components/ui'

/** Заглушка картки під час завантаження. */
export function VacancyCardSkeleton() {
  return (
    <Surface variant="card" className="flex gap-3 md:gap-4">
      <Skeleton className="size-12 md:size-14" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-5.5 w-3/5" />
        <Skeleton className="h-4 w-[30%]" />
        <Skeleton className="h-4 w-[45%]" />
        <div className="flex gap-2">
          <Skeleton className="h-7.5 w-14 rounded-pill" />
          <Skeleton className="h-7.5 w-12 rounded-pill" />
          <Skeleton className="h-7.5 w-20 rounded-pill" />
        </div>
      </div>
    </Surface>
  )
}
