import { textClasses, type TextVariant } from '@/styles/tokens'

/** Варіанти типографіки для Text/Heading (список — у src/styles/tokens.ts). */
export const textVariants = textClasses
export type { TextVariant }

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
