const productThemeStyles = import.meta.glob('../../tokens/build/*.css');

export const productThemes = Object.keys(productThemeStyles)
  .map((path) => path.slice(path.lastIndexOf('/') + 1, -'.css'.length))
  .sort();

export const loadProductThemes = () =>
  Promise.all(
    Object.values(productThemeStyles).map((loadTheme) => loadTheme()),
  );

export const getProductThemeLabel = (theme: string) =>
  theme
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');

export type ProductTheme = string;
