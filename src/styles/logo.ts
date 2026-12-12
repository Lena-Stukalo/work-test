/**
 * Класи фонів логотипів-заглушок. Повні рядки, а не `bg-logo-${n}`:
 * Tailwind знаходить класи статично в коді, динамічні назви він би не згенерував.
 */
export const logoColorClasses = [
  'bg-logo-1',
  'bg-logo-2',
  'bg-logo-3',
  'bg-logo-4',
  'bg-logo-5',
  'bg-logo-6',
] as const

/**
 * Стабільний колір логотипа: одна компанія завжди одного кольору,
 * незалежно від сторінки й порядку у списку. Повертає клас Tailwind.
 */
export function getLogoColorClass(companyName: string): string {
  let hash = 0
  for (const char of companyName) {
    hash = (hash * 31 + char.codePointAt(0)!) | 0
  }
  return logoColorClasses[Math.abs(hash) % logoColorClasses.length]!
}

/**
 * Перша літера (або цифра) назви компанії для логотипа, як у макеті: «Студія Піксель» → «С».
 * Пробіли й розділові знаки на початку пропускаються: «  «Зелений Кошик»» → «З».
 */
export function getLogoLetter(companyName: string): string {
  const letter = companyName.match(/[\p{L}\p{N}]/u)?.[0]
  return letter ? letter.toLocaleUpperCase('uk') : '?'
}
