import { Link } from 'react-router'

import { Icon } from '@/components/Icon'

/** Посилання «♡ Збережені вакансії» для шапки сторінки списку. */
export function FavoritesLink() {
  return (
    <Link
      to="/favorites"
      // Зона натискання 44px, але -5px зверху й знизу, щоб рядок заголовка лишився 34px, як у макеті
      className="-my-1.25 inline-flex min-h-11 items-center gap-1.5 text-label-sm text-link hover:text-link-hover"
    >
      <Icon name="heart" size={20} className="text-accent" />
      Збережені вакансії
    </Link>
  )
}
