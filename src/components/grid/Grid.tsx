import type { CSSProperties, HTMLAttributes } from 'react';
import './Grid.scss';

export type GridColumnCount = 1 | 2 | 3 | 4;
export type GridGap = 'sm' | 'md' | 'lg';
export type GridAlignItems = 'start' | 'center' | 'end' | 'stretch';

export type GridColumns = {
  base: GridColumnCount;
  tablet?: GridColumnCount;
  desktop?: GridColumnCount;
};

export interface GridProps extends HTMLAttributes<HTMLDivElement> {
  columns?: GridColumns;
  gap?: GridGap;
  alignItems?: GridAlignItems;
}

type GridStyle = CSSProperties & {
  '--layout-grid-columns-base': GridColumnCount;
  '--layout-grid-columns-tablet'?: GridColumnCount;
  '--layout-grid-columns-desktop'?: GridColumnCount;
};

export function Grid({
  alignItems = 'stretch',
  children,
  className,
  columns,
  gap = 'md',
  style,
  ...props
}: GridProps) {
  const gridStyle: GridStyle = {
    '--layout-grid-columns-base': columns?.base ?? 1,
    ...(columns?.tablet === undefined
      ? {}
      : { '--layout-grid-columns-tablet': columns.tablet }),
    ...(columns?.desktop === undefined
      ? {}
      : { '--layout-grid-columns-desktop': columns.desktop }),
    alignItems,
    ...style,
  };

  return (
    <div
      {...props}
      className={className ? `layout-grid ${className}` : 'layout-grid'}
      data-gap={gap}
      style={gridStyle}>
      {children}
    </div>
  );
}
