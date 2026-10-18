import { forwardRef, type InputHTMLAttributes } from 'react'
import './Input.scss'

export type InputSize = 'sm' | 'md' | 'lg'

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: InputSize
  invalid?: boolean
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ size = 'md', invalid, className, ...props }, ref) => (
    <input
      ref={ref}
      className={className ? `input ${className}` : 'input'}
      data-size={size}
      aria-invalid={invalid || undefined}
      {...props}
    />
  ),
)

Input.displayName = 'Input'