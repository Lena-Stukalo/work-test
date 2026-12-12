import { cn } from '@/lib/cn'

describe('cn', () => {
  it('не плутає розмір тексту з кольором', () => {
    expect(cn('text-heading-xl text-fg')).toBe('text-heading-xl text-fg')
  })

  it('пізніший клас перекриває ранній тієї ж групи', () => {
    expect(cn('text-body text-fg', 'text-meta text-fg-muted')).toBe('text-meta text-fg-muted')
    expect(cn('rounded-md', 'rounded-pill')).toBe('rounded-pill')
    const disabled = false
    expect(cn('p-4', disabled && 'p-2', undefined)).toBe('p-4')
  })
})
