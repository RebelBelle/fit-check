import type { ProductTheme } from '../theming/types'

export type ExampleModule = {
  title: string
  description: string
  Example: (props: { theme: ProductTheme }) => React.JSX.Element
}