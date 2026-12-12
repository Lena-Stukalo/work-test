import '@testing-library/jest-dom/vitest'

import { configure } from '@testing-library/react'
import { server } from '@tests/utils/server'

// jsdom не вміє <dialog>.showModal(): мінімальний поліфіл (open + подія close)
if (typeof HTMLDialogElement !== 'undefined' && !HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.open = false
    this.dispatchEvent(new Event('close'))
  }
}

// jsdom не вміє прокручувати: мок, щоб не було «Not implemented» і щоб тести могли перевірити виклик
window.scrollTo = vi.fn() as unknown as typeof window.scrollTo

// Під паралельним прогоном усіх файлів jsdom повільніший: 1 с за замовчуванням не завжди вистачає
configure({ asyncUtilTimeout: 3000 })

// Будь-який запит без обробника — помилка: тести не ходять у справжній API
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())
