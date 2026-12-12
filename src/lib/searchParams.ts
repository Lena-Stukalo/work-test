/** Номер сторінки з URL: лише ціле число ≥ 1, інакше 1. */
export function parsePage(value: string | null): number {
  const page = Number(value)
  return Number.isInteger(page) && page >= 1 ? page : 1
}

/**
 * Адреса з іншим номером сторінки. Решта параметрів (фільтри) зберігається;
 * перша сторінка — без `page`, щоб `/` і `/?page=1` не були різними адресами.
 */
export function hrefWithPage(
  pathname: string,
  searchParams: URLSearchParams,
  page: number,
): string {
  const next = new URLSearchParams(searchParams)
  if (page > 1) next.set('page', String(page))
  else next.delete('page')
  const search = next.toString()
  return search ? `${pathname}?${search}` : pathname
}
