import { Divider, Skeleton, Surface, VisuallyHidden } from '@/components/ui'

/** Заглушка сторінки деталей: та сама сітка, що й у VacancyDetails. */
export function VacancyDetailsSkeleton() {
  return (
    <Surface variant="details" aria-busy="true" className="flex flex-col gap-5 md:gap-6">
      <VisuallyHidden>Завантаження вакансії…</VisuallyHidden>
      <div className="flex flex-col gap-4 md:flex-row md:justify-between">
        <div className="flex flex-1 gap-4">
          <Skeleton className="size-14 rounded-lg md:size-18" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-7 w-4/5 md:h-8.5 md:w-1/2" />
            <Skeleton className="h-5 w-1/3 md:w-1/5" />
          </div>
        </div>
        <Skeleton className="h-11.5 w-full md:w-35" />
      </div>
      <Divider />
      <div className="flex flex-col gap-4 md:flex-row md:gap-12">
        <Skeleton className="h-10.5 w-36" />
        <Skeleton className="h-10.5 w-36" />
        <Skeleton className="h-10.5 w-36" />
      </div>
      <Divider />
      <div className="flex max-w-text flex-col gap-3">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-4" />
        <Skeleton className="h-4" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </Surface>
  )
}
