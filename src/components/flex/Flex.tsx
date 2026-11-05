import type { HTMLAttributes } from 'react';
import './Flex.scss';

export type FlexDirection = 'row' | 'column';
export type FlexGap = 'sm' | 'md' | 'lg';
export type FlexAlignItems = 'start' | 'center' | 'end' | 'stretch';
export type FlexJustifyContent = 'start' | 'center' | 'end' | 'between';

export interface FlexProps extends HTMLAttributes<HTMLDivElement> {
  direction?: FlexDirection;
  gap?: FlexGap;
  alignItems?: FlexAlignItems;
  justifyContent?: FlexJustifyContent;
  wrap?: boolean;
}

export function Flex({
  alignItems = 'stretch',
  children,
  className,
  direction = 'row',
  gap = 'md',
  justifyContent = 'start',
  wrap = false,
  ...props
}: FlexProps) {
  return (
    <div
      {...props}
      className={className ? `layout-flex ${className}` : 'layout-flex'}
      data-align-items={alignItems}
      data-direction={direction}
      data-gap={gap}
      data-justify-content={justifyContent}
      data-wrap={wrap}>
      {children}
    </div>
  );
}
