import { act, waitFor } from '@testing-library/react'
import { useQuery } from '@tanstack/react-query'
import { ApiError } from '@/api/client'
import { citiesQuery, vacanciesQuery } from '@/state/queries'
import type { VacanciesQuery } from '@/api/types'
import { shouldRetryQuery } from '@/state/queryClient'
import { makeVacancy } from '@/mocks/fixtures'
import { mockVacanciesApi } from '@tests/utils/mockApi'
import { createTestQueryClient, renderHookWithProviders } from '@tests/utils/render'
import { useVacancies } from '@/state/useVacancies'
import { useVacancy } from '@/state/useVacancy'

const seed = (count: number) =>
  Array.from({ length: count }, (_, i) =>
    makeVacancy({ id: 1000 + i, title: `Вакансія ${1000 + i}` }),
  )

describe('vacanciesQuery', () => {
  it('однакові по суті запити мають один ключ кешу', () => {
    expect(vacanciesQuery({ q: '  react ', remote: false, page: 1 }).queryKey).toEqual(
      vacanciesQuery({ q: 'react' }).queryKey,
    )
    expect(vacanciesQuery({ q: 'react', page: 2 }).queryKey).not.toEqual(
      vacanciesQuery({ q: 'react' }).queryKey,
    )
  })
})

describe('useVacancies', () => {
  it('завантажує наступну сторінку наперед', async () => {
    const { calls } = mockVacanciesApi(seed(25))
    const { result } = renderHookWithProviders(() => useVacancies({}))

    await waitFor(() => expect(result.current.data?.items).toHaveLength(10))
    await waitFor(() => expect(calls).toContain('GET ?page=2'))
    expect(calls).not.toContain('GET ?page=3')
  })

  it('показує попередню сторінку, поки вантажиться нова', async () => {
    mockVacanciesApi(seed(25))
    const queryClient = createTestQueryClient()
    const { result, rerender } = renderHookWithProviders(
      (query: VacanciesQuery) => useVacancies(query),
      { queryClient, initialProps: { q: 'Вакансія' } },
    )
    await waitFor(() => expect(result.current.data?.page).toBe(1))

    rerender({ q: 'Вакансія 1001' })
    expect(result.current.isPlaceholderData).toBe(true)
    expect(result.current.data?.page).toBe(1) // старі дані, не скелетон
    await waitFor(() => expect(result.current.isPlaceholderData).toBe(false))
  })
})

describe('useVacancy', () => {
  it('бере вакансію з кешу списку без окремого запиту', async () => {
    const { calls } = mockVacanciesApi(seed(5))
    const queryClient = createTestQueryClient()
    await act(() => queryClient.fetchQuery(vacanciesQuery({})))

    const { result } = renderHookWithProviders(() => useVacancy(1003), { queryClient })

    expect(result.current.data?.title).toBe('Вакансія 1003') // одразу, синхронно
    expect(calls).not.toContain('GET /vacancies/1003')
  })

  it('завантажує вакансію, якої немає в кеші', async () => {
    const { calls } = mockVacanciesApi(seed(5))
    const { result } = renderHookWithProviders(() => useVacancy(1004))

    await waitFor(() => expect(result.current.data?.title).toBe('Вакансія 1004'))
    expect(calls).toContain('GET /vacancies/1004')
  })

  it('не повторює 404', async () => {
    const { calls } = mockVacanciesApi(seed(1))
    const { result } = renderHookWithProviders(() => useVacancy(999))

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect((result.current.error as ApiError).isNotFound).toBe(true)
    expect(calls.filter((c) => c === 'GET /vacancies/999')).toHaveLength(1)
  })
})

describe('citiesQuery', () => {
  it('завантажує міста один раз за сесію', async () => {
    const { calls } = mockVacanciesApi([])
    const queryClient = createTestQueryClient()
    const first = renderHookWithProviders(() => useQuery(citiesQuery), { queryClient })
    await waitFor(() => expect(first.result.current.data).toHaveLength(2))

    const second = renderHookWithProviders(() => useQuery(citiesQuery), { queryClient })
    expect(second.result.current.data).toHaveLength(2)
    expect(calls.filter((c) => c === 'GET /cities')).toHaveLength(1)
  })
})

describe('shouldRetryQuery', () => {
  it.each([
    [new ApiError(404, 'Not Found'), false],
    [new ApiError(422, 'Invalid', { fieldErrors: { page: 'x' } }), false],
    [new ApiError(200, 'Bad shape', { kind: 'invalid-response' }), false],
    [new ApiError(500, 'Boom'), true],
    [new ApiError(0, 'Network'), true],
    [new Error('unknown'), true],
  ])('%s → перша спроба повтору: %s', (error, expected) => {
    expect(shouldRetryQuery(0, error)).toBe(expected)
  })

  it('повторює не більше двох разів', () => {
    const error = new ApiError(500, 'Boom')
    expect(shouldRetryQuery(1, error)).toBe(true)
    expect(shouldRetryQuery(2, error)).toBe(false)
  })
})
