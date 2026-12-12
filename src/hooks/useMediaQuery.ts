import { useCallback, useSyncExternalStore } from 'react'

/**
 * Підписка на медіазапит, наприклад `media.md` з lib/media.ts (`(min-width: 48rem)`).
 * Без matchMedia (SSR, jsdom) повертає false.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (typeof window === 'undefined' || !window.matchMedia) return () => {}
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    [query],
  )

  return useSyncExternalStore(
    subscribe,
    () =>
      typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query).matches : false,
    () => false,
  )
}
