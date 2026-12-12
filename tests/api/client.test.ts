import { http, HttpResponse } from 'msw'
import { API, server } from '@tests/utils/server'
import {
  addFavorite,
  ApiError,
  buildVacanciesSearch,
  getCities,
  getVacancies,
  getVacancy,
} from '@/api/client'
import { makeVacancy } from '@/mocks/fixtures'

describe('buildVacanciesSearch', () => {
  it('не передає порожні й типові значення', () => {
    expect(buildVacanciesSearch({})).toBe('')
    expect(buildVacanciesSearch({ q: '   ', remote: false, page: 1 })).toBe('')
  })

  it('обрізає пробіли в пошуку та кодує remote як 1', () => {
    const search = new URLSearchParams(
      buildVacanciesSearch({ q: '  розробник ', city: 2, salaryFrom: 0, remote: true, page: 3 }),
    )
    expect(Object.fromEntries(search)).toEqual({
      q: 'розробник',
      city: '2',
      salaryFrom: '0',
      remote: '1',
      page: '3',
    })
  })
})

describe('request', () => {
  it('повертає сторінку вакансій', async () => {
    server.use(
      http.get(`${API}/vacancies`, ({ request }) => {
        const url = new URL(request.url)
        return HttpResponse.json({
          items: [],
          total: 0,
          page: Number(url.searchParams.get('page') ?? 1),
          pages: 0,
        })
      }),
    )
    await expect(getVacancies({ page: 2 })).resolves.toMatchObject({ page: 2, total: 0 })
  })

  it('перетворює 404 на ApiError з isNotFound', async () => {
    server.use(
      http.get(`${API}/vacancies/:id`, () =>
        HttpResponse.json({ message: 'Not Found' }, { status: 404 }),
      ),
    )
    const error = await getVacancy(999).catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).isNotFound).toBe(true)
  })

  it('передає помилки валідації 422 у fieldErrors', async () => {
    server.use(
      http.get(`${API}/vacancies`, () =>
        HttpResponse.json({ errors: { salaryFrom: 'Вкажіть ціле число' } }, { status: 422 }),
      ),
    )
    const error = (await getVacancies({ salaryFrom: -1 }).catch((e: unknown) => e)) as ApiError
    expect(error.status).toBe(422)
    expect(error.fieldErrors).toEqual({ salaryFrom: 'Вкажіть ціле число' })
  })

  it('позначає мережеву помилку статусом 0', async () => {
    server.use(http.get(`${API}/vacancies/:id`, () => HttpResponse.error()))
    const error = (await getVacancy(1).catch((e: unknown) => e)) as ApiError
    expect(error.isNetwork).toBe(true)
  })

  it('розуміє відповідь 204 без тіла', async () => {
    server.use(http.post(`${API}/favorites/:id`, () => new HttpResponse(null, { status: 204 })))
    await expect(addFavorite(1)).resolves.toBeUndefined()
  })

  it('повертає вакансію, що відповідає схемі, і відкидає невідомі поля', async () => {
    const vacancy = makeVacancy({ id: 7 })
    server.use(http.get(`${API}/vacancies/:id`, () => HttpResponse.json({ ...vacancy, extra: 1 })))
    const result = await getVacancy(7)
    expect(result).toEqual(vacancy)
    expect(result).not.toHaveProperty('extra')
  })
})

/** Вакансія без обов'язкового поля title. */
function withoutTitle(vacancy: Record<string, unknown>) {
  const copy = { ...vacancy }
  delete copy.title
  return copy
}

describe('перевірка відповідей схемою', () => {
  const invalid = async (body: unknown) => {
    server.use(http.get(`${API}/vacancies/:id`, () => HttpResponse.json(body as object)))
    return (await getVacancy(1).catch((e: unknown) => e)) as ApiError
  }

  it.each([
    ['поле не того типу', { ...makeVacancy(), id: '1' }],
    ['немає обов’язкового поля', withoutTitle(makeVacancy())],
    ['некоректна дата', { ...makeVacancy(), publishedAt: 'вчора' }],
    ['зарплата не число', { ...makeVacancy(), salary: { from: '25 000' } }],
  ])('%s → ApiError invalid-response', async (_, body) => {
    const error = await invalid(body)
    expect(error).toBeInstanceOf(ApiError)
    expect(error.isInvalidResponse).toBe(true)
    expect(error.cause).toBeDefined() // деталі для налагодження
  })

  it('не JSON → invalid-response', async () => {
    server.use(http.get(`${API}/cities`, () => new HttpResponse('<html>', { status: 200 })))
    const error = (await getCities().catch((e: unknown) => e)) as ApiError
    expect(error.isInvalidResponse).toBe(true)
  })

  it('сторінка списку з некоректною вакансією теж відхиляється', async () => {
    server.use(
      http.get(`${API}/vacancies`, () =>
        HttpResponse.json({ items: [{ id: 1 }], total: 1, page: 1, pages: 1 }),
      ),
    )
    const error = (await getVacancies({}).catch((e: unknown) => e)) as ApiError
    expect(error.isInvalidResponse).toBe(true)
  })
})
