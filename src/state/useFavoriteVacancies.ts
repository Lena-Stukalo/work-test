import { type InfiniteData, useInfiniteQuery } from '@tanstack/react-query'

import type { Vacancy } from '@/api/types'
import type { FavoritesBatch } from '@/state/favoritesBatches'
import { favoritesQuery } from '@/state/queries'

type FavoritesView = {
  /** Збережені з усіх завантажених порцій, без дублікатів. */
  favorites: Vacancy[]
  /** Скільки вакансій уже переглянуто. */
  scanned: number
  /** Скільки вакансій в API загалом. */
  total: number
}

/** Склеює порції в один список. Поза хуком: стабільна функція — select не перераховується даремно. */
function selectFavorites(data: InfiniteData<FavoritesBatch>): FavoritesView {
  // Між порціями список міг зсунутися (нова вакансія): Map за id лишає кожну вакансію один раз
  const favorites = [
    ...new Map(data.pages.flatMap((batch) => batch.favorites).map((v) => [v.id, v])).values(),
  ]
  return {
    favorites,
    scanned: data.pages.reduce((sum, batch) => sum + batch.scanned, 0),
    total: data.pages.at(-1)?.totalVacancies ?? 0,
  }
}

/**
 * Збережені вакансії порціями (див. state/favoritesBatches.ts — чому це обхід сторінок):
 * `fetchNextPage()` вантажить ще 2 сторінки, `hasNextPage` — чи лишились непереглянуті.
 */
export function useFavoriteVacancies() {
  return useInfiniteQuery({ ...favoritesQuery, select: selectFavorites })
}
