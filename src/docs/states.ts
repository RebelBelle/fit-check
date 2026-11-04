export const forcedClass: Partial<Record<string, string>> = {
  hover: 'is-hovered',
  focus: 'is-focused',
  active: 'is-active',
};

export const stateComments: Partial<Record<string, string>> = {
  hover: '{/* Hover preview */}',
  focus: '{/* Keyboard focus preview */}',
  active: '{/* Active preview */}',
  disabled: '{/* Disabled preview */}',
  error: '{/* Error preview */}',
};

export const buttonPlaygroundStates = [
  'default',
  'hover',
  'focusVisible',
  'active',
  'disabled',
  'loading',
] as const;

export type ButtonPlaygroundState = (typeof buttonPlaygroundStates)[number];

const buttonStatePreviews: Record<
  ButtonPlaygroundState,
  { className?: string; disabled: boolean; loading: boolean; comment?: string }
> = {
  default: { disabled: false, loading: false },
  hover: {
    className: 'is-hovered',
    disabled: false,
    loading: false,
    comment: '{/* Hover preview */}',
  },
  focusVisible: {
    className: 'is-focused',
    disabled: false,
    loading: false,
    comment: '{/* Keyboard focus preview */}',
  },
  active: {
    className: 'is-active',
    disabled: false,
    loading: false,
    comment: '{/* Active preview */}',
  },
  disabled: {
    disabled: true,
    loading: false,
    comment: '{/* Disabled preview */}',
  },
  loading: {
    disabled: false,
    loading: true,
    comment: '{/* Loading preview */}',
  },
};

export function getButtonStatePreview(state: ButtonPlaygroundState) {
  return buttonStatePreviews[state];
}
