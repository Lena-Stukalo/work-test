import { getVacancies } from '@/api/client'
import type { Vacancy } from '@/api/types'

/** Скільки сторінок API (по 10 вакансій) переглядає одна порція «Завантажити більше». */
export const FAVORITES_PAGES_PER_BATCH = 2

/** Діапазон сторінок API для однієї порції (включно). */
export type FavoritesPageRange = { from: number; to: number }

export const firstFavoritesRange: FavoritesPageRange = { from: 1, to: FAVORITES_PAGES_PER_BATCH }

/** Результат однієї порції. */
export type FavoritesBatch = {
  /** Збережені вакансії з переглянутих сторінок. */
  favorites: Vacancy[]
  /** Остання переглянута сторінка API. */
  lastPage: number
  /** Скільки сторінок в API (на момент запиту). */
  totalPages: number
  /** Скільки вакансій в API загалом. */
  totalVacancies: number
  /** Скільки вакансій переглянуто в цій порції. */
  scanned: number
}

/**
 * Одна порція збережених: сторінки `from…to` списку вакансій паралельно, відбір `isFavorite`.
 *
 * В API немає ендпоінта для списку збережених і фільтра за ними, розмір сторінки фіксований (10).
 * Щоб не тягнути весь список одразу, сторінка збережених вантажить його порціями
 * по FAVORITES_PAGES_PER_BATCH сторінок (useInfiniteQuery, кнопка «Завантажити більше»).
 * Це стратегія завантаження для кешу, а не запит до API, тому файл — у state/.
 */
export async function fetchFavoritesBatch(
  range: FavoritesPageRange,
  signal?: AbortSignal,
): Promise<FavoritesBatch> {
  const pages = await Promise.all(
    Array.from({ length: range.to - range.from + 1 }, (_, i) =>
      getVacancies({ page: range.from + i }, signal),
    ),
  )
  const last = pages.at(-1)!
  const items = pages.flatMap((page) => page.items)

  return {
    favorites: items.filter((v) => v.isFavorite),
    // Якщо список скоротився, сторінок могло стати менше, ніж ми запитали
    lastPage: Math.min(range.to, last.pages),
    totalPages: last.pages,
    totalVacancies: last.total,
    scanned: items.length,
  }
}

/** Діапазон наступної порції або undefined, якщо сторінки закінчились. */
export function nextFavoritesRange(last: FavoritesBatch): FavoritesPageRange | undefined {
  if (last.lastPage >= last.totalPages) return undefined
  const from = last.lastPage + 1
  return { from, to: Math.min(from + FAVORITES_PAGES_PER_BATCH - 1, last.totalPages) }
}
