import { useEffect } from 'react'
import { useLocation } from 'react-router'

/**
 * Прокрутка вгору при навігації — єдиний механізм у застосунку (викликається в App).
 * Реагує на зміну шляху й параметрів адреси: перехід між сторінками, пагінація, новий пошук.
 * «Завантажити більше» адресу не змінює, тож позицію не скидає.
 */
export function useScrollToTopOnNavigation() {
  const { pathname, search } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname, search])
}
