export const forcedClass: Partial<Record<string, string>> = {
  hover: 'is-hovered',
  focus: 'is-focused',
};

export const stateComments: Partial<Record<string, string>> = {
  hover: '{/* Pointer hover preview */}',
  focus: '{/* Keyboard focus preview */}',
  disabled: '{/* Disabled preview */}',
  invalid: '{/* Error preview */}',
};