import { useState } from 'react'
import { cn } from '@/lib/cn'
import { getLogoColorClass, getLogoLetter } from '@/styles/logo'

type LogoSize = 'card' | 'details'

type CompanyLogoProps = {
  /** Назва компанії: перша літера й стабільний колір фону, якщо картинки немає. */
  name: string
  /** URL логотипа (`company.logo`). null або картинка не завантажилась — показуємо літеру. */
  src: string | null
  /** card — 48 → 56, details — 56 → 72 (mobile → desktop). */
  size?: LogoSize
  /** Закрита вакансія: логотип напівпрозорий. */
  dimmed?: boolean
  className?: string
}

const sizeClasses: Record<LogoSize, string> = {
  card: 'size-12 rounded-md text-logo-sm md:size-14 md:text-logo-md',
  details: 'size-14 rounded-lg text-logo-lg md:size-18 md:text-logo-xl',
}

/**
 * Логотип компанії.
 * - Є `src` і картинка завантажилась — показуємо її (вписану без обрізання: логотипи бувають 200×80).
 * - `src` немає або картинка впала — квадрат зі стабільним кольором і першою літерою назви, як у макеті.
 * Декоративний: назва компанії й так є поруч.
 */
export function CompanyLogo({
  name,
  src,
  size = 'card',
  dimmed = false,
  className,
}: CompanyLogoProps) {
  // Запам'ятовуємо, яка саме адреса впала: якщо src зміниться, пробуємо нову
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showImage = src !== null && src !== failedSrc

  return (
    <div
      aria-hidden
      className={cn(
        'grid flex-none place-items-center overflow-hidden text-white select-none',
        sizeClasses[size],
        showImage
          ? 'bg-surface shadow-[inset_0_0_0_1px_var(--color-divider)]'
          : getLogoColorClass(name),
        dimmed && 'opacity-50',
        className,
      )}
    >
      {showImage ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          className="size-full object-contain"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        getLogoLetter(name)
      )}
    </div>
  )
}
