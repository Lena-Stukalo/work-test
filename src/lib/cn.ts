import { type ClassValue, clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

import { logoTextClasses, radiusTokens, shadowTokens, textClasses } from '@/styles/tokens'

/**
 * tailwind-merge має знати власні токени теми, інакше вважає `text-heading-xl` кольором
 * і викидає його поруч із `text-fg`. Назви — з src/styles/tokens.ts.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [...Object.keys(textClasses), ...Object.keys(logoTextClasses)],
      radius: [...radiusTokens],
      shadow: [...shadowTokens],
    },
  },
})

/** Об'єднує класи; пізніші перекривають ранніші: cn('p-4', className). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
