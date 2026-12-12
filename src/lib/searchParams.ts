/** Адреса з параметрами: `/` без `?`, якщо параметрів немає. */
export function toHref(pathname: string, params: URLSearchParams): string {
  const search = params.toString()
  return search ? `${pathname}?${search}` : pathname
}
