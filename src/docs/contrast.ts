// The token build finds the low colors; this says what that means on screen
import contrastNotes from '../../tokens/build/contrast.json';
import type { ProductTheme } from '../theming/types';

export type LowColor = { use: 'text' | 'icon' | 'focus'; ratio: number };
type ComponentColor = {
  variant: string;
  part: 'text' | 'icon' | 'dot';
  ratio: number;
};
export type ContrastIssue = {
  rule: 'A11Y-04' | 'A11Y-05';
  variant: string;
  message: string;
};

const notes = contrastNotes as Record<
  string,
  {
    colors: Record<string, LowColor>;
    components: Record<string, ComponentColor[]>;
  }
>;

const colorMessages: Record<LowColor['use'], string> = {
  text: 'White text on this color is hard to read',
  icon: 'Icons in this color are hard to see on white',
  focus: 'The focus outline in this color is hard to see on white',
};
const partMessages: Record<ComponentColor['part'], string> = {
  text: 'White text is hard to read',
  icon: 'Icon is hard to see on white',
  dot: 'Dot is hard to see on white',
};

export const lowColors = (theme: ProductTheme) => notes[theme]?.colors ?? {};

export const colorMessage = ({ use, ratio }: LowColor) =>
  `${colorMessages[use]} (${ratio}:1)`;

/** A component's issues in a theme, by docs page address. */
export const componentIssues = (
  theme: ProductTheme,
  slug: string,
): ContrastIssue[] =>
  (notes[theme]?.components[slug] ?? []).map(({ variant, part, ratio }) => ({
    // Text contrast, or non-text contrast for icons and dots
    rule: part === 'text' ? 'A11Y-04' : 'A11Y-05',
    variant,
    message: `${partMessages[part]} (${ratio}:1)`,
  }));
