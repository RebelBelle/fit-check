import type { HTMLAttributes } from 'react'

type StackProps = HTMLAttributes<HTMLDivElement> & {
  gap?: 'none' | 'xs' | 'sm' | 'md' | 'lg'
  align?: 'start' | 'center' | 'end' | 'stretch'
  direction?: 'column' | 'row'
}

export function Stack({ gap = 'md', align = 'stretch', direction = 'column', className = '', ...props }: StackProps) {
  return <div className={`stack stack-gap-${gap} stack-align-${align} stack-${direction} ${className}`.trim()} {...props} />
}
