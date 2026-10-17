import type { CSSProperties, HTMLAttributes } from 'react'

type GridProps = HTMLAttributes<HTMLDivElement> & {
  columns?: number
  minColumnWidth?: string
  gap?: 'xs' | 'sm' | 'md' | 'lg'
}

export function Grid({ columns, minColumnWidth = '14rem', gap = 'md', className = '', style, ...props }: GridProps) {
  const gridStyle = {
    ...style,
    ...(columns ? { '--grid-columns': columns } : { '--grid-min-column': minColumnWidth }),
  } as CSSProperties

  const layout = columns ? 'grid-fixed' : 'grid-auto'
  return <div className={`grid ${layout} grid-gap-${gap} ${className}`.trim()} style={gridStyle} {...props} />
}
