import type { HTMLAttributes } from 'react'

type ContainerProps = HTMLAttributes<HTMLDivElement> & {
  size?: 'narrow' | 'standard' | 'wide' | 'full'
}

export function Container({ size = 'standard', className = '', ...props }: ContainerProps) {
  return <div className={`container container-${size} ${className}`.trim()} {...props} />
}
