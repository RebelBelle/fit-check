export const productThemes = ['theme-1', 'theme-2'] as const;

export type ProductTheme = (typeof productThemes)[number];
