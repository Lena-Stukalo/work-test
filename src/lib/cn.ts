import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/**
 * tailwind-merge має знати власні токени теми, інакше вважає `text-heading-xl` кольором
 * і викидає його поруч із `text-fg`. Списки мають збігатися з src/styles/index.css.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        'heading-xl',
        'heading-lg',
        'heading-md',
        'title-lg',
        'title-md',
        'body-lg',
        'body',
        'body-md',
        'body-sm-plus',
        'body-sm',
        'label',
        'label-sm',
        'emphasis',
        'caption',
        'badge',
        'badge-lg',
        'meta',
        'logo-sm',
        'logo-md',
        'logo-lg',
        'logo-xl',
      ],
      radius: ['sm', 'md', 'lg', 'xl', '2xl', 'pill'],
      shadow: ['overlay'],
    },
  },
})

/** Об'єднує класи; пізніші перекривають ранніші: cn('p-4', className). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
