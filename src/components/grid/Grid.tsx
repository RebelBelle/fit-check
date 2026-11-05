import type { CSSProperties, HTMLAttributes } from 'react';
import './Grid.scss';

export type GridColumnCount = 1 | 2 | 3 | 4;
export type GridTrackWeight = GridColumnCount;
export type GridColumnTracks =
  | readonly [GridTrackWeight, GridTrackWeight]
  | readonly [GridTrackWeight, GridTrackWeight, GridTrackWeight]
  | readonly [
      GridTrackWeight,
      GridTrackWeight,
      GridTrackWeight,
      GridTrackWeight,
    ];
export type GridColumnLayout = GridColumnCount | GridColumnTracks;
export type GridGap = 'sm' | 'md' | 'lg';
export type GridAlignItems = 'start' | 'center' | 'end' | 'stretch';

export type GridColumns = {
  base: GridColumnLayout;
  tablet?: GridColumnLayout;
  desktop?: GridColumnLayout;
};

export interface GridProps extends HTMLAttributes<HTMLDivElement> {
  columns?: GridColumns;
  gap?: GridGap;
  alignItems?: GridAlignItems;
}

type GridStyle = CSSProperties & {
  '--layout-grid-template-base': string;
  '--layout-grid-template-tablet': string;
  '--layout-grid-template-desktop': string;
};

function getGridTemplate(columns: GridColumnLayout): string {
  return typeof columns === 'number'
    ? `repeat(${columns}, minmax(0, 1fr))`
    : columns.map((weight) => `minmax(0, ${weight}fr)`).join(' ');
}

export function Grid({
  alignItems = 'stretch',
  children,
  className,
  columns,
  gap = 'md',
  style,
  ...props
}: GridProps) {
  const baseColumns = columns?.base ?? 1;
  const tabletColumns = columns?.tablet ?? baseColumns;
  const desktopColumns = columns?.desktop ?? tabletColumns;
  const gridStyle: GridStyle = {
    '--layout-grid-template-base': getGridTemplate(baseColumns),
    '--layout-grid-template-tablet': getGridTemplate(tabletColumns),
    '--layout-grid-template-desktop': getGridTemplate(desktopColumns),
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
