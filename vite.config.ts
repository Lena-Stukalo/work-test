/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        // Бібліотеки окремими чанками: кешуються браузером між деплоями (змінюються рідше за код)
        // і не роздувають основний чанк понад 500 кБ
        codeSplitting: {
          groups: [
            {
              name: 'react',
              test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/,
              priority: 30,
            },
            { name: 'query', test: /node_modules[\\/]@tanstack[\\/]/, priority: 20 },
            {
              name: 'forms',
              test: /node_modules[\\/](react-hook-form|@hookform|zod)[\\/]/,
              priority: 20,
            },
            { name: 'vendor', test: /node_modules[\\/]/, priority: 10 },
          ],
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      // Лише для тестів: хелпери з tests/utils
      '@tests': fileURLToPath(new URL('./tests', import.meta.url)),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    // Сторінкові тести з MSW під паралельним прогоном інколи довші за 5 с за замовчуванням
    testTimeout: 15_000,
    // Усі тести — в окремій папці tests/ (структура повторює src/)
    include: ['tests/**/*.test.{ts,tsx}'],
    setupFiles: ['./tests/setup.ts'],
    css: false,
    // Тести ніколи не ходять у справжній API: запити перехоплює MSW (tests/utils/server.ts)
    env: { VITE_API_BASE_URL: 'https://api.test' },
  },
})
