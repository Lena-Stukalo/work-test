import { ApiError } from '@/api/client'

type ErrorInfo = {
  message: string
  /** Чи має сенс повторювати: для 404 і 422 — ні. */
  retryable: boolean
}

/** Зрозумілий текст помилки для користувача. */
export function describeError(error: unknown): ErrorInfo {
  if (error instanceof ApiError) {
    if (error.isNetwork) {
      return {
        message: "Немає з'єднання з сервером. Перевірте інтернет і спробуйте ще раз.",
        retryable: true,
      }
    }
    if (error.isInvalidResponse) {
      // Повтор дасть ту саму відповідь: проблема на боці сервера
      return {
        message: 'Сервер повернув дані в неочікуваному форматі. Спробуйте пізніше.',
        retryable: false,
      }
    }
    if (error.isNotFound) {
      return { message: 'Цієї вакансії більше немає: можливо, її видалили.', retryable: false }
    }
    if (error.status === 422) {
      return {
        message: 'Сервер не прийняв запит. Оновіть сторінку й спробуйте ще раз.',
        retryable: false,
      }
    }
    if (error.status >= 500) {
      return {
        message: 'Сервер тимчасово недоступний. Спробуйте ще раз за хвилину.',
        retryable: true,
      }
    }
  }
  return { message: 'Сталася неочікувана помилка. Спробуйте ще раз.', retryable: true }
}
