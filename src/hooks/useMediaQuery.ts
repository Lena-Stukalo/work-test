import { useCallback, useSyncExternalStore } from 'react'

/**
 * Підписка на медіазапит. Приймає як `(min-width: 768px)`, так і `@media (min-width: 768px)`
 * з lib/media.ts. Без matchMedia (SSR, jsdom) повертає false.
 */
export function useMediaQuery(query: string): boolean {
  const mq = query.replace(/^@media\s*/, '')

  const subscribe = useCallback(
    (onChange: () => void) => {
      if (typeof window === 'undefined' || !window.matchMedia) return () => {}
      const list = window.matchMedia(mq)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    [mq],
  )

  return useSyncExternalStore(
    subscribe,
    () =>
      typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(mq).matches : false,
    () => false,
  )
}
