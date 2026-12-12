import type { Vacancy } from '@/api/types'

let nextId = 900_000

/** Вакансія для тестів і кітчен-синку. Id з окремого діапазону, щоб не збігатися зі справжніми. */
export function makeVacancy(overrides: Partial<Vacancy> = {}): Vacancy {
  const id = overrides.id ?? nextId++
  return {
    id,
    title: 'Frontend-розробник (Junior)',
    company: { name: 'Студія Піксель', logo: null },
    city: { id: 1, name: 'Київ' },
    salary: { from: 25000, to: 35000 },
    remote: true,
    tags: ['HTML', 'CSS', 'JavaScript'],
    description: 'Шукаємо розробника в команду.\nНаставник на перші три місяці.',
    publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    isHot: false,
    isClosed: false,
    isFavorite: false,
    ...overrides,
  }
}
