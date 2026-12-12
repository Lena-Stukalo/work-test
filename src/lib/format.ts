import type { Vacancy } from '@/api/types'

const LOCALE = 'uk-UA'

// Роздільник тисяч — нерозривний пробіл: «25 000» не розірветься на два рядки
const numberFormat = new Intl.NumberFormat(LOCALE)
const dateFormat = new Intl.DateTimeFormat(LOCALE, {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})
const relativeFormat = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'always' })

/** «25 000 – 35 000 грн», «від 28 000 грн», «до 30 000 грн» або null, якщо зарплату не вказано. */
export function formatSalary(salary: Vacancy['salary']): string | null {
  if (!salary) return null
  const { from, to } = salary
  const n = (value: number) => numberFormat.format(value)
  if (from != null && to != null)
    return from === to ? `${n(from)} грн` : `${n(from)} – ${n(to)} грн`
  if (from != null) return `від ${n(from)} грн`
  if (to != null) return `до ${n(to)} грн`
  return null
}

/** «Київ · Віддалено», «Львів», «Віддалено» або null. */
export function formatLocation(city: Vacancy['city'], remote: boolean): string | null {
  const parts = [city?.name, remote ? 'Віддалено' : null].filter(Boolean)
  return parts.length ? parts.join(' · ') : null
}

/** «28 листопада 2026» (без « р.», який додає Intl). */
export function formatDate(iso: string): string {
  const parts = dateFormat.formatToParts(new Date(iso))
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value
  return `${get('day')} ${get('month')} ${get('year')}`
}

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

/**
 * Відносна дата як у макеті: «щойно», «5 хвилин тому», «2 години тому», «вчора», «2 дні тому».
 * Старше 30 днів — повна дата.
 */
export function formatRelativeDate(iso: string, now: Date = new Date()): string {
  const date = new Date(iso)
  const diff = now.getTime() - date.getTime()

  if (diff < MINUTE) return 'щойно'
  if (diff < HOUR) return relativeFormat.format(-Math.floor(diff / MINUTE), 'minute')
  if (diff < DAY) return relativeFormat.format(-Math.floor(diff / HOUR), 'hour')

  // Далі рахуємо календарні дні, а не 24-годинні проміжки
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  const days = Math.max(1, Math.round((startOfDay(now) - startOfDay(date)) / DAY))
  // Intl каже «учора» і «позавчора», у макеті — «вчора» і «2 дні тому»
  if (days === 1) return 'вчора'
  if (days <= 30) return relativeFormat.format(-days, 'day')
  return formatDate(iso)
}

const pluralRules = new Intl.PluralRules(LOCALE)

/**
 * Узгодження з числом: pluralize(40, ['вакансія', 'вакансії', 'вакансій']) → «вакансій».
 * Форми: [one, few, many].
 */
export function pluralize(count: number, [one, few, many]: [string, string, string]): string {
  switch (pluralRules.select(count)) {
    case 'one':
      return one
    case 'few':
      return few
    default:
      return many
  }
}

/** Абзаци опису: API розділяє їх одним «\n». */
export function splitParagraphs(text: string): string[] {
  return text
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
}
