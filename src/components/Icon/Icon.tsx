import type { SVGProps } from 'react'

import { type IconName, icons } from './registry'

type IconProps = Omit<SVGProps<SVGSVGElement>, 'children'> & {
  name: IconName
  /** Розмір у px. За замовчуванням — рідний розмір іконки з макета (24 або 16). */
  size?: number
  /** Текст для скрінрідера. Без нього іконка декоративна (aria-hidden). */
  label?: string
}

export function Icon({ name, size, label, ...rest }: IconProps) {
  const icon = icons[name]
  const px = size ?? icon.size
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={px}
      height={px}
      viewBox={`0 0 ${icon.size} ${icon.size}`}
      fill="currentColor"
      focusable="false"
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      {...rest}
    >
      {icon.paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )
}
