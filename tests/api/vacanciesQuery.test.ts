import { hasActiveFilters, parseVacanciesQuery, toSearchParams } from '@/api/vacanciesQuery'

const parse = (search: string) => parseVacanciesQuery(new URLSearchParams(search))
const serialize = (query: Parameters<typeof toSearchParams>[0]) => toSearchParams(query).toString()

describe('parseVacanciesQuery — рядок → канонічний запит', () => {
  it('читає всі параметри', () => {
    expect(parse('q=%20react%20&city=2&salaryFrom=30000&remote=1&page=3')).toEqual({
      q: 'react',
      city: 2,
      salaryFrom: 30000,
      remote: true,
      page: 3,
    })
  })

  it('порожні й типові значення не потрапляють у запит', () => {
    expect(parse('')).toEqual({})
    expect(parse('q=%20%20&remote=0&page=1')).toEqual({})
  })

  it.each([
    ['city=abc'],
    ['city=0'],
    ['city=-1'],
    ['city=1.5'],
    ['salaryFrom=-1'],
    ['salaryFrom=1.5'],
    ['salaryFrom=abc'],
    ['salaryFrom=99999999'],
    ['remote=true'],
    ['page=0'],
    ['page=abc'],
  ])('%s → відкидає некоректне (API дав би 422)', (search) => {
    expect(parse(search)).toEqual({})
  })

  it('зарплата 0 — валідне значення', () => {
    expect(parse('salaryFrom=0')).toEqual({ salaryFrom: 0 })
  })

  it('обрізає задовгий пошук', () => {
    expect(parse(`q=${'а'.repeat(150)}`).q).toHaveLength(100)
  })
})

describe('toSearchParams — запит → рядок (адреса, API, ключ кешу)', () => {
  it('пише лише змістовні параметри у фіксованому порядку', () => {
    expect(serialize({})).toBe('')
    expect(serialize({ q: '   ', remote: false, page: 1 })).toBe('')
    expect(serialize({ page: 3, remote: true, salaryFrom: 0, city: 2, q: '  розробник ' })).toBe(
      'q=%D1%80%D0%BE%D0%B7%D1%80%D0%BE%D0%B1%D0%BD%D0%B8%D0%BA&city=2&salaryFrom=0&remote=1&page=3',
    )
  })

  it('remote кодується як 1: API ігнорує remote=true', () => {
    expect(serialize({ remote: true })).toBe('remote=1')
  })

  it('туди й назад дає той самий запит', () => {
    const query = { q: 'Frontend-розробник', city: 3, salaryFrom: 25000, remote: true, page: 2 }
    expect(parseVacanciesQuery(toSearchParams(query))).toEqual(query)
  })
})

describe('hasActiveFilters', () => {
  it('сторінка не рахується фільтром', () => {
    expect(hasActiveFilters({})).toBe(false)
    expect(hasActiveFilters({ page: 3 })).toBe(false)
    expect(hasActiveFilters({ remote: true })).toBe(true)
    expect(hasActiveFilters({ salaryFrom: 0 })).toBe(true)
  })
})
