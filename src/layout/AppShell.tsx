import type { HTMLAttributes } from 'react'

type AppShellProps = HTMLAttributes<HTMLDivElement>

export function AppShell({ children, className = '', ...props }: AppShellProps) {
  return <div className={`app-shell ${className}`.trim()} {...props}>{children}</div>
}
