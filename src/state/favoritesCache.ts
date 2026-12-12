import type { InfiniteData, QueryClient } from '@tanstack/react-query'

import type { VacanciesPage, Vacancy } from '@/api/types'
import type { FavoritesBatch } from '@/state/favoritesBatches'
import { vacancyKeys } from '@/state/queryKeys'

type FavoritesData = InfiniteData<FavoritesBatch>

/** Де стояла прибрана вакансія: щоб відкат повернув її на те саме місце. */
type RemovedFavorite = { batch: number; index: number; vacancy: Vacancy }

/** isFavorite лише цієї вакансії у списках і деталях. Інші вакансії не чіпаємо. */
function setFavoriteFlag(queryClient: QueryClient, id: number, isFavorite: boolean) {
  const patch = (v: Vacancy) => (v.id === id ? { ...v, isFavorite } : v)
  queryClient.setQueriesData<VacanciesPage>({ queryKey: vacancyKeys.lists() }, (old) =>
    old ? { ...old, items: old.items.map(patch) } : old,
  )
  queryClient.setQueryData<Vacancy>(vacancyKeys.detail(id), (old) => (old ? patch(old) : old))
}

function removeFromFavorites(queryClient: QueryClient, id: number): RemovedFavorite[] {
  const removed: RemovedFavorite[] = []
  queryClient.setQueryData<FavoritesData>(vacancyKeys.favorites(), (old) => {
    if (!old) return old
    return {
      ...old,
      pages: old.pages.map((batch, batchIndex) => {
        const index = batch.favorites.findIndex((v) => v.id === id)
        if (index === -1) return batch
        removed.push({ batch: batchIndex, index, vacancy: batch.favorites[index]! })
        return { ...batch, favorites: batch.favorites.filter((v) => v.id !== id) }
      }),
    }
  })
  return removed
}

function restoreToFavorites(queryClient: QueryClient, removed: RemovedFavorite[]) {
  if (removed.length === 0) return
  queryClient.setQueryData<FavoritesData>(vacancyKeys.favorites(), (old) => {
    if (!old) return old
    const pages = old.pages.map((batch) => ({ ...batch, favorites: [...batch.favorites] }))
    for (const { batch, index, vacancy } of removed) {
      const target = pages[batch]
      // Порцію могли перезавантажити, або вакансія вже повернулась — тоді не дублюємо
      if (!target || target.favorites.some((v) => v.id === vacancy.id)) continue
      target.favorites.splice(Math.min(index, target.favorites.length), 0, vacancy)
    }
    return { ...old, pages }
  })
}

/**
 * Optimistic update «сердечка» в усьому кеші: списки, деталі, збережені.
 *
 * Повертає відкат, який зворотним патчем повертає стан **лише цієї вакансії**. Знімок усього кешу
 * тут не годиться: якщо швидко клікнути сердечко A, потім B, а запит A впаде, відновлення знімка
 * затерло б оптимістичний стан B.
 *
 * Нову вакансію в збережені не вставляємо: невідомо, в яку порцію вона потрапляє. Після мутації
 * кеш оновлюється з сервера (лише вже завантажені порції), і вона з'явиться на своєму місці.
 */
export function applyFavoriteToCache(
  queryClient: QueryClient,
  vacancy: Vacancy,
  isFavorite: boolean,
) {
  const previous = vacancy.isFavorite
  setFavoriteFlag(queryClient, vacancy.id, isFavorite)
  const removed = isFavorite ? [] : removeFromFavorites(queryClient, vacancy.id)

  return () => {
    setFavoriteFlag(queryClient, vacancy.id, previous)
    restoreToFavorites(queryClient, removed)
  }
}
