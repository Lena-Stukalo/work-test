import { Icon } from '@/components/Icon'
import { cn } from '@/lib/cn'

/** Сердечко: контур (не збережено) або заповнене акцентне (збережено). Для FavoriteButton і FavoriteToggle. */
export function FavoriteIcon({ active, className }: { active: boolean; className?: string }) {
  return (
    <Icon
      name={active ? 'heart-filled' : 'heart'}
      className={cn(active ? 'text-accent' : 'text-icon', className)}
    />
  )
}
