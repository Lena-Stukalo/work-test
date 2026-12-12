import { getBaseUrl } from '@/api/client'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('getBaseUrl', () => {
  it('без VITE_API_BASE_URL кидає зрозумілу помилку', () => {
    vi.stubEnv('VITE_API_BASE_URL', '')
    expect(() => getBaseUrl()).toThrow('Не задано VITE_API_BASE_URL')
  })

  it('прибирає завершальні слеші', () => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example/c/token/api//')
    expect(getBaseUrl()).toBe('https://api.example/c/token/api')
  })
})
