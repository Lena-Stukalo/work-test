/**
 * Варіанти типографіки та кольори тексту. Повні назви класів записані літерально,
 * бо Tailwind знаходить класи статичним пошуком у коді.
 */
export const textVariants = {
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

export type TextVariant = keyof typeof textVariants

export const textColors = {
  fg: 'text-fg',
  'fg-muted': 'text-fg-muted',
  'fg-subtle': 'text-fg-subtle',
  'fg-on-accent': 'text-fg-on-accent',
  link: 'text-link',
  accent: 'text-accent',
  'hot-fg': 'text-hot-fg',
  'closed-fg': 'text-closed-fg',
  'danger-fg': 'text-danger-fg',
} as const

export type TextColor = keyof typeof textColors
