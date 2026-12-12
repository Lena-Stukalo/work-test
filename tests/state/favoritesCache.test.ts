import type { InfiniteData } from '@tanstack/react-query'
import type { FavoritesBatch } from '@/state/favoritesBatches'
import type { VacanciesPage, Vacancy } from '@/api/types'
import { makeVacancy } from '@/mocks/fixtures'
import { applyFavoriteToCache } from '@/state/favoritesCache'
import { vacanciesQuery, vacancyQuery } from '@/state/queries'
import { vacancyKeys } from '@/state/queryKeys'
import { createTestQueryClient } from '@tests/utils/render'

const a = makeVacancy({ id: 1, title: 'A', isFavorite: true })
const b = makeVacancy({ id: 2, title: 'B', isFavorite: true })
const c = makeVacancy({ id: 3, title: 'C', isFavorite: true })

function seedCache() {
  const queryClient = createTestQueryClient()
  queryClient.setQueryData<VacanciesPage>(vacanciesQuery({}).queryKey, {
    items: [a, b, c],
    total: 3,
    page: 1,
    pages: 1,
  })
  queryClient.setQueryData(vacancyQuery(1).queryKey, a)
  queryClient.setQueryData<InfiniteData<FavoritesBatch>>(vacancyKeys.favorites(), {
    pageParams: [{ from: 1, to: 2 }],
    pages: [{ favorites: [a, b, c], lastPage: 1, totalPages: 1, totalVacancies: 3, scanned: 3 }],
  })
  return queryClient
}

const listFlags = (qc: ReturnType<typeof seedCache>) =>
  qc
    .getQueryData<VacanciesPage>(vacanciesQuery({}).queryKey)!
    .items.map((v: Vacancy) => `${v.title}:${v.isFavorite}`)
const favoriteTitles = (qc: ReturnType<typeof seedCache>) =>
  qc
    .getQueryData<InfiniteData<FavoritesBatch>>(vacancyKeys.favorites())!
    .pages.flatMap((p) => p.favorites.map((v) => v.title))

describe('applyFavoriteToCache', () => {
  it('змінює вакансію всюди: список, деталі, збережені', () => {
    const qc = seedCache()
    applyFavoriteToCache(qc, a, false)

    expect(listFlags(qc)).toEqual(['A:false', 'B:true', 'C:true'])
    expect(qc.getQueryData<Vacancy>(vacancyQuery(1).queryKey)!.isFavorite).toBe(false)
    expect(favoriteTitles(qc)).toEqual(['B', 'C'])
  })

  it('відкат A не затирає оптимістичний стан B', () => {
    const qc = seedCache()
    const rollbackA = applyFavoriteToCache(qc, a, false)
    applyFavoriteToCache(qc, b, false)

    rollbackA() // запит A впав, запит B ще в дорозі

    expect(listFlags(qc)).toEqual(['A:true', 'B:false', 'C:true'])
    expect(qc.getQueryData<Vacancy>(vacancyQuery(1).queryKey)!.isFavorite).toBe(true)
    // A повернулась на своє місце, B лишилась прибраною
    expect(favoriteTitles(qc)).toEqual(['A', 'C'])
  })

  it('відкат не дублює вакансію, якщо вона вже повернулась у збережені', () => {
    const qc = seedCache()
    const rollback = applyFavoriteToCache(qc, a, false)
    applyFavoriteToCache(qc, { ...a, isFavorite: false }, true) // повторний клік
    qc.setQueryData<InfiniteData<FavoritesBatch>>(vacancyKeys.favorites(), (old) => ({
      ...old!,
      pages: [{ ...old!.pages[0]!, favorites: [a, b, c] }], // перезавантаження з сервера
    }))

    rollback()

    expect(favoriteTitles(qc)).toEqual(['A', 'B', 'C'])
  })
})
