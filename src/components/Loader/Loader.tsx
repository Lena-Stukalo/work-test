import { VisuallyHidden } from '@/components/ui/VisuallyHidden'
import { cn } from '@/lib/cn'

type LoaderSize = 'sm' | 'md' | 'lg'

type LoaderProps = {
  /** sm 16 — у кнопці, md 24 — в рядку, lg 40 — на всю область. */
  size?: LoaderSize
  /** Текст для скрінрідера. Без нього лоадер декоративний (коли стан уже оголошено поруч). */
  label?: string
  /** Центрувати в блоці з відступами: заглушка сторінки чи секції. Колір — акцентний. */
  block?: boolean
  className?: string
}

const sizes: Record<LoaderSize, number> = { sm: 16, md: 24, lg: 40 }

/** Спінер завантаження. Колір — від батька (`currentColor`). */
export function Loader({ size = 'md', label, block = false, className }: LoaderProps) {
  const px = sizes[size]
  return (
    <span
      role={label ? 'status' : undefined}
      aria-hidden={label ? undefined : true}
      className={cn(
        'inline-flex items-center justify-center',
        block && 'flex w-full py-10 text-accent',
        className,
      )}
    >
      <svg
        width={px}
        height={px}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden
        className="flex-none animate-spin"
      >
        <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
        <path
          d="M21.5 12A9.5 9.5 0 0 0 12 2.5"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      {label && <VisuallyHidden>{label}</VisuallyHidden>}
    </span>
  )
}
