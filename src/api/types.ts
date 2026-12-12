import type { z } from 'zod'

import type { citySchema, vacanciesPageSchema, vacancySchema } from './schemas'

// Типи відповідей виводяться зі схем (api/schemas.ts): тип і перевірка завжди збігаються

export type City = z.infer<typeof citySchema>

export type Vacancy = z.infer<typeof vacancySchema>

export type VacanciesPage = z.infer<typeof vacanciesPageSchema>

/** Параметри GET /vacancies (усі необов'язкові). */
export type VacanciesQuery = {
  q?: string
  city?: number
  salaryFrom?: number
  remote?: boolean
  page?: number
}
