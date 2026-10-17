import type { HTMLAttributes } from 'react'
import type { ProductTheme } from './types'

type ProductThemeScopeProps = HTMLAttributes<HTMLDivElement> & {
  theme: ProductTheme
}

export function ProductThemeScope({ theme, className = '', ...props }: ProductThemeScopeProps) {
  return <div className={`product-theme-scope ${className}`.trim()} data-product-theme={theme} {...props} />
}
