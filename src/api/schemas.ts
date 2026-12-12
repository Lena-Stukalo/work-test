import { z } from 'zod'

/**
 * Схеми відповідей API (див. API.md). Відповідь перевіряється перед тим, як потрапити в кеш:
 * якщо бекенд змінить формат, застосунок покаже зрозумілу помилку, а не впаде десь у рендері.
 * Типи (`Vacancy`, `City`, `VacanciesPage`) виводяться звідси — тип і перевірка не розійдуться.
 * Невідомі поля не помилка: zod їх відкидає.
 */

export const citySchema = z.object({
  id: z.number().int(),
  name: z.string(),
})

export const vacancySchema = z.object({
  id: z.number().int(),
  title: z.string(),
  company: z.object({
    name: z.string(),
    /** URL зображення; null — показуємо першу літеру назви. */
    logo: z.string().nullable(),
  }),
  city: citySchema.nullable(),
  /** Грн на місяць; може бути лише `from`, лише `to` або null. */
  salary: z
    .object({
      from: z.number().optional(),
      to: z.number().optional(),
    })
    .nullable(),
  remote: z.boolean(),
  tags: z.array(z.string()),
  /** Простий текст, абзаци розділені `\n`. */
  description: z.string(),
  /** ISO 8601. Перевіряємо, що дата справді парситься: її форматує інтерфейс. */
  publishedAt: z.string().refine((value) => !Number.isNaN(Date.parse(value)), {
    message: 'Некоректна дата',
  }),
  isHot: z.boolean(),
  isClosed: z.boolean(),
  isFavorite: z.boolean(),
})

export const vacanciesPageSchema = z.object({
  items: z.array(vacancySchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  pages: z.number().int().nonnegative(),
})

export const citiesSchema = z.array(citySchema)

/** Тіло помилки: 404 — `{ message }`, 422 — `{ errors: { поле: текст } }`. */
export const errorBodySchema = z.object({
  message: z.string().optional(),
  errors: z.record(z.string(), z.string()).optional(),
})
