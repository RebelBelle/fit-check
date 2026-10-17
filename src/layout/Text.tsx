import type { ComponentPropsWithoutRef, ElementType } from 'react'

type TextProps = ComponentPropsWithoutRef<'span'> & {
  as?: ElementType
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  weight?: 'regular' | 'medium' | 'semibold'
  tone?: 'default' | 'muted' | 'accent'
}

export function Text({ as: Element = 'span', size = 'md', weight = 'regular', tone = 'default', className = '', ...props }: TextProps) {
  return <Element className={`text text-${size} text-weight-${weight} text-tone-${tone} ${className}`.trim()} {...props} />
}
