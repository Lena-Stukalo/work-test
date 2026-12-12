import {
  emptyFilters,
  filtersToSearchParams,
  hasActiveFilters,
  parseFilters,
  toVacanciesQuery,
} from '@/lib/vacancyFilters'

const parse = (search: string) => parseFilters(new URLSearchParams(search))

describe('parseFilters', () => {
  it('читає всі фільтри', () => {
    expect(parse('q=%20react%20&city=2&salaryFrom=30000&remote=1&page=3')).toEqual({
      q: 'react',
      city: 2,
      salaryFrom: 30000,
      remote: true,
    })
  })

  it('без параметрів — порожні фільтри', () => {
    expect(parse('')).toEqual(emptyFilters)
  })

  it.each([
    ['city=abc', { city: null }],
    ['city=0', { city: null }],
    ['city=-1', { city: null }],
    ['city=1.5', { city: null }],
    ['salaryFrom=-1', { salaryFrom: null }],
    ['salaryFrom=1.5', { salaryFrom: null }],
    ['salaryFrom=abc', { salaryFrom: null }],
    ['salaryFrom=99999999', { salaryFrom: null }],
    ['salaryFrom=0', { salaryFrom: 0 }],
    ['remote=true', { remote: false }],
    ['remote=0', { remote: false }],
  ])('%s → відкидає некоректне', (search, expected) => {
    expect(parse(search)).toMatchObject(expected)
  })

  it('обрізає задовгий пошук', () => {
    expect(parse(`q=${'а'.repeat(150)}`).q).toHaveLength(100)
  })
})

describe('filtersToSearchParams', () => {
  it('пише лише заповнені фільтри й без page', () => {
    expect(
      filtersToSearchParams({ q: ' react ', city: 1, salaryFrom: 0, remote: true }).toString(),
    ).toBe('q=react&city=1&salaryFrom=0&remote=1')
    expect(filtersToSearchParams(emptyFilters).toString()).toBe('')
  })

  it('туди й назад дає те саме', () => {
    const filters = { q: 'Frontend-розробник', city: 3, salaryFrom: 25000, remote: false }
    expect(parseFilters(filtersToSearchParams(filters))).toEqual(filters)
  })
})

describe('toVacanciesQuery / hasActiveFilters', () => {
  it('перетворює фільтри на параметри API', () => {
    expect(toVacanciesQuery(emptyFilters)).toEqual({})
    expect(toVacanciesQuery({ q: 'react', city: null, salaryFrom: 0, remote: true })).toEqual({
      q: 'react',
      salaryFrom: 0,
      remote: true,
    })
  })

  it('знає, чи є активні фільтри', () => {
    expect(hasActiveFilters(emptyFilters)).toBe(false)
    expect(hasActiveFilters({ ...emptyFilters, remote: true })).toBe(true)
  })
})
