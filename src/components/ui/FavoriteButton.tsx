import type { ButtonHTMLAttributes } from 'react'

import { FavoriteIcon } from './FavoriteIcon'
import { IconButton } from './IconButton'

type FavoriteButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  active: boolean
  /** Назва вакансії: потрапляє в aria-label, щоб у списку кнопки розрізнялися. */
  vacancyTitle: string
}

/** Сердечко в картці списку (44×44). */
export function FavoriteButton({ active, vacancyTitle, ...rest }: FavoriteButtonProps) {
  return (
    <IconButton
      label={active ? `Прибрати «${vacancyTitle}» зі збережених` : `Зберегти «${vacancyTitle}»`}
      aria-pressed={active}
      {...rest}
    >
      <FavoriteIcon active={active} />
    </IconButton>
  )
}
