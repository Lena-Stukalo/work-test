import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import {
  colorClasses,
  logoTextClasses,
  radiusTokens,
  shadowTokens,
  textClasses,
} from '@/styles/tokens'

/**
 * Значення токенів — у @theme (index.css), назви для TypeScript — у tokens.ts.
 * Тест не дає їм розійтися: новий токен у CSS без запису в tokens.ts (чи навпаки) — помилка.
 */
// Vitest запускається з кореня проєкту
const css = readFileSync(resolve(process.cwd(), 'src/styles/index.css'), 'utf8')

/** Назви змінних `--<prefix>-<name>:` з @theme, без службових (`--text-x--line-height`, `--color-*: initial`). */
function themeNames(prefix: string): string[] {
  const names = [...css.matchAll(new RegExp(`--${prefix}-([a-z0-9-]+?)(--[a-z-]+)?:`, 'g'))]
    .filter((m) => !m[2])
    .map((m) => m[1]!)
  return [...new Set(names)].sort()
}

const sorted = (values: Iterable<string>) => [...values].sort()

describe('токени теми: tokens.ts ↔ index.css', () => {
  it('текстові стилі', () => {
    expect(sorted([...Object.keys(textClasses), ...Object.keys(logoTextClasses)])).toEqual(
      themeNames('text'),
    )
  })

  it('кольори', () => {
    expect(sorted(Object.keys(colorClasses))).toEqual(themeNames('color'))
  })

  it('радіуси й тіні', () => {
    expect(sorted(radiusTokens)).toEqual(themeNames('radius'))
    expect(sorted(shadowTokens)).toEqual(themeNames('shadow'))
  })

  it('класи збігаються з назвами (Tailwind шукає їх як рядки)', () => {
    for (const [name, className] of Object.entries({ ...textClasses, ...logoTextClasses })) {
      expect(className).toBe(`text-${name}`)
    }
    for (const [name, className] of Object.entries(colorClasses)) {
      expect(className).toBe(`bg-${name}`)
    }
  })
})
