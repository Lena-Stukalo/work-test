import { delay, http, HttpResponse } from 'msw'
import type { Vacancy } from '@/api/types'
import { API, server } from '@tests/utils/server'

export const MOCK_CITIES = [
  { id: 1, name: 'Київ' },
  { id: 2, name: 'Львів' },
]

type MockApiOptions = {
  /** Наступні запити до збережених завершаться помилкою 500. */
  failFavorites?: boolean
  /** Список вакансій відповідає 500. */
  failList?: boolean
  /** Затримка відповіді списку, мс (щоб побачити стан завантаження). */
  listDelay?: number
}

/**
 * Імітація API в пам'яті: пагінація по 10, POST/DELETE /favorites змінюють isFavorite.
 * Повертає живі db і options: тести перевіряють стан «сервера» й можуть «полагодити» його посеред тесту.
 */
export function mockVacanciesApi(initial: Vacancy[], initialOptions: MockApiOptions = {}) {
  const options = { ...initialOptions }
  const db = initial.map((v) => ({ ...v }))
  const calls: string[] = []

  server.use(
    http.get(`${API}/vacancies`, async ({ request }) => {
      const url = new URL(request.url)
      calls.push(`GET ${url.search}`)
      await delay(options.listDelay ?? 10)
      if (options.failList) return HttpResponse.json({ message: 'Boom' }, { status: 500 })

      // Та сама поведінка, що й у справжнього API (див. docs/api-notes.md)
      const params = url.searchParams
      const q = params.get('q')?.toLowerCase()
      const city = params.get('city')
      const salaryFrom = params.get('salaryFrom')
      const page = params.get('page') ?? '1'
      if (city !== null && !MOCK_CITIES.some((c) => String(c.id) === city)) {
        return HttpResponse.json({ errors: { city: 'Невідоме місто' } }, { status: 422 })
      }
      if (salaryFrom !== null && !/^\d+$/.test(salaryFrom)) {
        return HttpResponse.json({ errors: { salaryFrom: 'Вкажіть ціле число' } }, { status: 422 })
      }
      if (!/^[1-9]\d*$/.test(page)) {
        return HttpResponse.json({ errors: { page: 'Невірний номер сторінки' } }, { status: 422 })
      }

      const found = db.filter(
        (v) =>
          (!q || v.title.toLowerCase().includes(q) || v.company.name.toLowerCase().includes(q)) &&
          (city === null || String(v.city?.id) === city) &&
          // Перетин діапазонів: «25 000 – 35 000» підходить під «від 30 000»; без зарплати — ні
          (salaryFrom === null ||
            (v.salary !== null &&
              (v.salary.to ?? Number.POSITIVE_INFINITY) >= Number(salaryFrom))) &&
          (params.get('remote') !== '1' || v.remote),
      )
      const n = Number(page)
      return HttpResponse.json({
        items: found.slice((n - 1) * 10, n * 10),
        total: found.length,
        page: n,
        pages: Math.ceil(found.length / 10),
      })
    }),
    http.get(`${API}/vacancies/:id`, async ({ params }) => {
      calls.push(`GET /vacancies/${params.id}`)
      await delay(10)
      const v = db.find((x) => x.id === Number(params.id))
      return v ? HttpResponse.json(v) : HttpResponse.json({ message: 'Not Found' }, { status: 404 })
    }),
    http.get(`${API}/cities`, async () => {
      calls.push('GET /cities')
      await delay(10)
      return HttpResponse.json(MOCK_CITIES)
    }),
    http.post(`${API}/favorites/:id`, async ({ params }) => {
      calls.push(`POST ${params.id}`)
      await delay(10)
      if (options.failFavorites) return HttpResponse.json({ message: 'Boom' }, { status: 500 })
      const v = db.find((x) => x.id === Number(params.id))
      if (!v) return HttpResponse.json({ message: 'Not Found' }, { status: 404 })
      v.isFavorite = true
      return new HttpResponse(null, { status: 204 })
    }),
    http.delete(`${API}/favorites/:id`, async ({ params }) => {
      calls.push(`DELETE ${params.id}`)
      await delay(10)
      if (options.failFavorites) return HttpResponse.json({ message: 'Boom' }, { status: 500 })
      const v = db.find((x) => x.id === Number(params.id))
      if (!v) return HttpResponse.json({ message: 'Not Found' }, { status: 404 })
      v.isFavorite = false
      return new HttpResponse(null, { status: 204 })
    }),
  )

  return { db, calls, options }
}
