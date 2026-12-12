import {
  formatDate,
  formatLocation,
  formatRelativeDate,
  formatSalary,
  pluralize,
  splitParagraphs,
} from '@/lib/format'

// Intl ставить нерозривний пробіл між тисячами
const nb = (s: string) => s.replace(/ (?=\d{3})/g, ' ')

describe('formatSalary', () => {
  it.each([
    [{ from: 25000, to: 35000 }, nb('25 000 – 35 000 грн')],
    [{ from: 28000 }, nb('від 28 000 грн')],
    [{ to: 30000 }, nb('до 30 000 грн')],
    [{ from: 20000, to: 20000 }, nb('20 000 грн')],
    [{}, null],
    [null, null],
  ])('%j → %s', (salary, expected) => {
    expect(formatSalary(salary)).toBe(expected)
  })
})

describe('formatLocation', () => {
  const kyiv = { id: 1, name: 'Київ' }
  it.each([
    [kyiv, true, 'Київ · Віддалено'],
    [kyiv, false, 'Київ'],
    [null, true, 'Віддалено'],
    [null, false, null],
  ])('%j, remote=%s → %s', (city, remote, expected) => {
    expect(formatLocation(city, remote)).toBe(expected)
  })
})

describe('formatRelativeDate', () => {
  const now = new Date(2026, 11, 12, 15, 0) // 12 грудня 2026, 15:00 (локальний час)
  const ago = (ms: number) => new Date(now.getTime() - ms).toISOString()
  const H = 3_600_000

  it.each([
    [ago(20_000), 'щойно'],
    [ago(5 * 60_000), '5 хвилин тому'],
    [ago(2 * H), '2 години тому'],
    [ago(5 * H), '5 годин тому'],
    [ago(23 * H), '23 години тому'],
    [new Date(2026, 11, 11, 9).toISOString(), 'вчора'],
    [new Date(2026, 11, 10, 9).toISOString(), '2 дні тому'],
    [new Date(2026, 11, 7, 9).toISOString(), '5 днів тому'],
    [new Date(2026, 9, 1, 9).toISOString(), '1 жовтня 2026'],
  ])('%s → %s', (iso, expected) => {
    expect(formatRelativeDate(iso, now)).toBe(expected)
  })
})

describe('formatDate', () => {
  it('повертає дату без « р.»', () => {
    expect(formatDate(new Date(2026, 10, 28, 12).toISOString())).toBe('28 листопада 2026')
  })
})

describe('pluralize', () => {
  const forms: [string, string, string] = ['вакансія', 'вакансії', 'вакансій']
  it.each([
    [1, 'вакансія'],
    [3, 'вакансії'],
    [5, 'вакансій'],
    [11, 'вакансій'],
    [21, 'вакансія'],
    [40, 'вакансій'],
  ])('%i → %s', (n, expected) => {
    expect(pluralize(n, forms)).toBe(expected)
  })
})

describe('splitParagraphs', () => {
  it('ділить за \\n і прибирає порожні рядки', () => {
    expect(splitParagraphs('Перший.\nДругий.\n\n  Третій. ')).toEqual([
      'Перший.',
      'Другий.',
      'Третій.',
    ])
  })
})
