import { extraIcons } from './extraIcons'
import { icons as designIcons } from './icons'

/** Іконки з макета (icons.ts, згенеровано) + кілька власних у тому ж стилі (extraIcons.ts). */
export const icons = { ...designIcons, ...extraIcons }

export type IconName = keyof typeof icons
