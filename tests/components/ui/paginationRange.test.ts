import { getPaginationRange } from '@/components/ui/paginationRange'

describe('getPaginationRange', () => {
  it('приклади з коментаря в paginationRange.ts', () => {
    expect(getPaginationRange(1, 4)).toEqual([1, 2, 3, 4])
    expect(getPaginationRange(5, 10)).toEqual([1, 'ellipsis-start', 4, 5, 6, 'ellipsis-end', 10])
  })

  it('показує всі сторінки, якщо їх мало', () => {
    expect(getPaginationRange(1, 4)).toEqual([1, 2, 3, 4])
    expect(getPaginationRange(1, 7)).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it('ставить «…» біля країв', () => {
    expect(getPaginationRange(1, 12)).toEqual([1, 2, 3, 4, 5, 'ellipsis-end', 12])
    expect(getPaginationRange(12, 12)).toEqual([1, 'ellipsis-start', 8, 9, 10, 11, 12])
    expect(getPaginationRange(6, 12)).toEqual([1, 'ellipsis-start', 5, 6, 7, 'ellipsis-end', 12])
  })

  it('має сталу довжину', () => {
    for (let page = 1; page <= 20; page++) {
      expect(getPaginationRange(page, 20)).toHaveLength(7)
    }
  })

  it('без сусідів (mobile) — 5 елементів', () => {
    expect(getPaginationRange(6, 12, 0)).toEqual([1, 'ellipsis-start', 6, 'ellipsis-end', 12])
  })

  it('обрізає некоректну поточну сторінку', () => {
    expect(getPaginationRange(99, 12)).toEqual(getPaginationRange(12, 12))
  })
})
