import { render, screen } from '@testing-library/react'

import { ErrorBoundary } from '@/components/ErrorBoundary'

function Boom(): never {
  throw new Error('Зламався рендер')
}

describe('ErrorBoundary', () => {
  it('замість білого екрана показує «Щось пішло не так» і деталі в dev', () => {
    // React і сам ErrorBoundary пишуть помилку в консоль — у тесті це шум
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Щось пішло не так')
    expect(screen.getByRole('button', { name: 'Перезавантажити' })).toBeEnabled()
    // Тести працюють у dev-режимі: повідомлення помилки видно
    expect(screen.getByText(/Зламався рендер/)).toBeInTheDocument()
    expect(consoleError).toHaveBeenCalled()

    consoleError.mockRestore()
  })

  it('без помилки рендерить дітей', () => {
    render(
      <ErrorBoundary>
        <p>Усе добре</p>
      </ErrorBoundary>,
    )
    expect(screen.getByText('Усе добре')).toBeInTheDocument()
  })
})
