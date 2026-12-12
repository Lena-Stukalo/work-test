import { useInfiniteQuery, type InfiniteData } from '@tanstack/react-query'
import type { FavoritesBatch } from '@/api/favorites'
import type { Vacancy } from '@/api/types'
import { favoritesQuery } from '@/state/queries'

export type FavoritesView = {
  /** Збережені з усіх завантажених порцій, без дублікатів. */
  favorites: Vacancy[]
  /** Скільки вакансій уже переглянуто. */
  scanned: number
  /** Скільки вакансій в API загалом. */
  total: number
}

/** Склеює порції в один список. Поза хуком: стабільна функція — select не перераховується даремно. */
function selectFavorites(data: InfiniteData<FavoritesBatch>): FavoritesView {
  // Між порціями список міг зсунутися (нова вакансія) — та сама вакансія двічі не показується
  const seen = new Set<number>()
  const favorites = data.pages
    .flatMap((batch) => batch.favorites)
    .filter((v) => !seen.has(v.id) && Boolean(seen.add(v.id)))
  return {
    favorites,
    scanned: data.pages.reduce((sum, batch) => sum + batch.scanned, 0),
    total: data.pages.at(-1)?.totalVacancies ?? 0,
  }
}

/**
 * Збережені вакансії порціями (див. api/favorites.ts — чому це обхід сторінок):
 * `fetchNextPage()` вантажить ще 2 сторінки, `hasNextPage` — чи лишились непереглянуті.
 */
export function useFavoriteVacancies() {
  return useInfiniteQuery({ ...favoritesQuery, select: selectFavorites })
}
