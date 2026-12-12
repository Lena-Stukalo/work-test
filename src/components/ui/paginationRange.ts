export type PaginationItem = number | 'ellipsis-start' | 'ellipsis-end'

/**
 * Номери сторінок з «…». Завжди видно першу, останню, поточну і `siblings` сусідів.
 * Довжина результату стала (2·siblings + 5), щоб кнопки не «стрибали» при переході.
 *
 *   getPaginationRange(1, 4)  → [1, 2, 3, 4]
 *   getPaginationRange(5, 10) → [1, '…', 4, 5, 6, '…', 10]
 */
export function getPaginationRange(current: number, total: number, siblings = 1): PaginationItem[] {
  const range = (from: number, to: number) =>
    Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i)

  const slots = siblings * 2 + 5
  if (total <= slots) return range(1, total)

  const page = Math.min(Math.max(current, 1), total)
  const left = Math.max(page - siblings, 1)
  const right = Math.min(page + siblings, total)
  const showStart = left > 3
  const showEnd = right < total - 2
  const edgeCount = 3 + siblings * 2

  if (!showStart) return [...range(1, edgeCount), 'ellipsis-end', total]
  if (!showEnd) return [1, 'ellipsis-start', ...range(total - edgeCount + 1, total)]
  return [1, 'ellipsis-start', ...range(left, right), 'ellipsis-end', total]
}
