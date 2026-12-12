import { render, screen } from '@testing-library/react'

import { ConfigGuard } from '@/components/ConfigGuard'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('ConfigGuard', () => {
  it('без VITE_API_BASE_URL показує на екрані, що саме не налаштовано', () => {
    vi.stubEnv('VITE_API_BASE_URL', '')
    render(
      <ConfigGuard>
        <p>Застосунок</p>
      </ConfigGuard>,
    )

    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent('Застосунок не налаштовано')
    expect(alert).toHaveTextContent('Не задано VITE_API_BASE_URL')
    expect(screen.queryByText('Застосунок')).not.toBeInTheDocument()
  })

  it('з адресою API рендерить застосунок', () => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example/c/token/api')
    render(
      <ConfigGuard>
        <p>Застосунок</p>
      </ConfigGuard>,
    )
    expect(screen.getByText('Застосунок')).toBeInTheDocument()
  })
})
