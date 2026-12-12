import { screen } from '@testing-library/react'
import { mockVacanciesApi } from '@tests/utils/mockApi'
import { renderWithProviders } from '@tests/utils/render'

import { App } from '@/App'

describe('App', () => {
  it('показує список за адресою /', async () => {
    mockVacanciesApi([])
    renderWithProviders(<App />, { route: '/' })
    expect(await screen.findByText('Вакансій не знайдено')).toBeInTheDocument()
  })

  it('показує 404 для невідомої адреси (сторінка вантажиться окремим чанком)', async () => {
    renderWithProviders(<App />, { route: '/nope' })
    expect(await screen.findByRole('heading', { name: 'Сторінку не знайдено' })).toBeInTheDocument()
  })
})
