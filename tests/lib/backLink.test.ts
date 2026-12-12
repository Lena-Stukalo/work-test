import { getBackLink } from '@/lib/backLink'

describe('getBackLink', () => {
  it('повертає на ту саму сторінку списку', () => {
    expect(getBackLink({ from: '/?page=3' })).toEqual({
      to: '/?page=3',
      label: 'До списку вакансій',
    })
  })

  it('повертає до збережених', () => {
    expect(getBackLink({ from: '/favorites?page=2' })).toEqual({
      to: '/favorites?page=2',
      label: 'До збережених вакансій',
    })
  })

  it('без стану або з чужою адресою веде на список', () => {
    expect(getBackLink(null).to).toBe('/')
    expect(getBackLink({ from: 'https://evil.example' }).to).toBe('/')
    expect(getBackLink({ from: '//evil.example' }).to).toBe('/')
  })
})
