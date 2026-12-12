/**
 * Назви токенів теми для TypeScript — єдине місце.
 *
 * Значення токенів живуть у `@theme` (src/styles/index.css): так працює Tailwind v4. Тут — лише
 * назви й готові класи, бо Tailwind знаходить класи статичним пошуком у коді: `text-${name}`
 * він би не згенерував. З цих списків беруть Text/Heading, cn() (tailwind-merge) і UI kit.
 *
 * Синхронність з index.css перевіряє tests/styles/tokens.test.ts: новий токен — правка там і тут,
 * забути другу не дасть тест.
 */

/** Текстові стилі: `text-<назва>` задає розмір, висоту рядка й насиченість. */
export const textClasses = {
  'heading-xl': 'text-heading-xl',
  'heading-lg': 'text-heading-lg',
  'heading-md': 'text-heading-md',
  'title-lg': 'text-title-lg',
  'title-md': 'text-title-md',
  'body-lg': 'text-body-lg',
  body: 'text-body',
  'body-md': 'text-body-md',
  'body-sm-plus': 'text-body-sm-plus',
  'body-sm': 'text-body-sm',
  label: 'text-label',
  'label-sm': 'text-label-sm',
  emphasis: 'text-emphasis',
  caption: 'text-caption',
  badge: 'text-badge',
  'badge-lg': 'text-badge-lg',
  meta: 'text-meta',
} as const

/** Літера логотипа-заглушки. Не варіанти `Text`, тому окремо. */
export const logoTextClasses = {
  'logo-sm': 'text-logo-sm',
  'logo-md': 'text-logo-md',
  'logo-lg': 'text-logo-lg',
  'logo-xl': 'text-logo-xl',
} as const

/** Кольори теми з класом фону (для UI kit і довідки). */
export const colorClasses = {
  white: 'bg-white',
  page: 'bg-page',
  surface: 'bg-surface',
  'surface-muted': 'bg-surface-muted',
  fg: 'bg-fg',
  'fg-muted': 'bg-fg-muted',
  'fg-subtle': 'bg-fg-subtle',
  'fg-on-accent': 'bg-fg-on-accent',
  link: 'bg-link',
  'link-hover': 'bg-link-hover',
  border: 'bg-border',
  'border-strong': 'bg-border-strong',
  divider: 'bg-divider',
  accent: 'bg-accent',
  'accent-hover': 'bg-accent-hover',
  'accent-active': 'bg-accent-active',
  'accent-soft': 'bg-accent-soft',
  icon: 'bg-icon',
  'icon-muted': 'bg-icon-muted',
  'hot-bg': 'bg-hot-bg',
  'hot-fg': 'bg-hot-fg',
  'closed-bg': 'bg-closed-bg',
  'closed-fg': 'bg-closed-fg',
  'danger-bg': 'bg-danger-bg',
  'danger-fg': 'bg-danger-fg',
  focus: 'bg-focus',
  skeleton: 'bg-skeleton',
  overlay: 'bg-overlay',
  'logo-1': 'bg-logo-1',
  'logo-2': 'bg-logo-2',
  'logo-3': 'bg-logo-3',
  'logo-4': 'bg-logo-4',
  'logo-5': 'bg-logo-5',
  'logo-6': 'bg-logo-6',
} as const

export const radiusTokens = ['sm', 'md', 'lg', 'xl', '2xl', 'pill'] as const

export const shadowTokens = ['overlay'] as const

export type TextVariant = keyof typeof textClasses
export type ColorToken = keyof typeof colorClasses
