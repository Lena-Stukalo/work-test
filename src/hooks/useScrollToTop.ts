import { useEffect } from 'react'

/** Прокрутка вгору при зміні ключа (номер сторінки, шлях). */
export function useScrollToTop(key: unknown) {
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [key])
}
