import { act, renderHook } from '@testing-library/react'

import { useMediaQuery } from '@/hooks/useMediaQuery'

/** Мінімальний matchMedia: один запит, керована відповідність, події change. */
function mockMatchMedia(initial: boolean) {
  let matches = initial
  const listeners = new Set<() => void>()
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    get matches() {
      return matches
    },
    media: query,
    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
  }))
  return {
    set(value: boolean) {
      matches = value
      listeners.forEach((listener) => listener())
    },
  }
}

const original = window.matchMedia
afterEach(() => {
  window.matchMedia = original
})

describe('useMediaQuery', () => {
  it('повертає початкове значення й оновлюється на подію change', () => {
    const media = mockMatchMedia(false)
    const { result } = renderHook(() => useMediaQuery('(min-width: 48rem)'))
    expect(result.current).toBe(false)
    expect(window.matchMedia).toHaveBeenCalledWith('(min-width: 48rem)')

    act(() => media.set(true))
    expect(result.current).toBe(true)
  })

  it('без matchMedia (jsdom, SSR) повертає false', () => {
    // @ts-expect-error — імітуємо середовище без matchMedia
    window.matchMedia = undefined
    const { result } = renderHook(() => useMediaQuery('(min-width: 48rem)'))
    expect(result.current).toBe(false)
  })
})
