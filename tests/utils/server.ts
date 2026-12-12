import { setupServer } from 'msw/node'

/** MSW-сервер для тестів. Обробники додаються в кожному тесті через server.use(). */
export const server = setupServer()

/** Базова адреса API в тестах (задана в vite.config.ts → test.env). */
export const API = 'https://api.test'
