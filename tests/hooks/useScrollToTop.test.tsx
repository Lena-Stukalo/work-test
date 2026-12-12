import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Link, MemoryRouter } from 'react-router'

import { useScrollToTopOnNavigation } from '@/hooks/useScrollToTop'

function Harness() {
  useScrollToTopOnNavigation()
  return (
    <>
      <Link to="/favorites">Інша сторінка</Link>
      <Link to="/?page=2">Наступна сторінка</Link>
    </>
  )
}

describe('useScrollToTopOnNavigation', () => {
  it('прокручує вгору при зміні шляху й параметрів адреси', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Harness />
      </MemoryRouter>,
    )
    const scrollTo = vi.mocked(window.scrollTo)
    scrollTo.mockClear()

    await userEvent.click(screen.getByRole('link', { name: 'Наступна сторінка' }))
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 0 })

    scrollTo.mockClear()
    await userEvent.click(screen.getByRole('link', { name: 'Інша сторінка' }))
    expect(scrollTo).toHaveBeenCalledWith({ top: 0 })
  })
})
