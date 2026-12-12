/** Стан навігації, який картка передає на сторінку деталей. */
export type FromState = { from?: string }

/**
 * Куди веде «назад» з деталей: туди, звідки прийшли (та сама сторінка списку з фільтрами
 * або збережені). Якщо відкрили посиланням напряму — на список.
 */
export function getBackLink(state: unknown): { to: string; label: string } {
  const from = (state as FromState | null)?.from
  // Лише внутрішні адреси: стан історії може бути будь-яким
  const safe =
    typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') ? from : '/'
  return safe.startsWith('/favorites')
    ? { to: safe, label: 'До збережених вакансій' }
    : { to: safe, label: 'До списку вакансій' }
}
