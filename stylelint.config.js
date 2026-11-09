// Component styles take values from tokens: raw units, colors, and easing
// curves are banned on every property, and the few unitless typography and
// stacking properties must read a token.
const useToken = 'Use a design token (var(--product-*)).';

export default {
  extends: ['stylelint-config-standard-scss'],
  ignoreFiles: ['dist/**', 'node_modules/**', 'tokens/build/**'],
  plugins: ['stylelint-order'],
  rules: {
    'max-nesting-depth': 3,
    'order/properties-alphabetical-order': true,
  },
  overrides: [
    {
      files: ['src/components/**/*.scss'],
      rules: {
        // Media queries cannot read custom properties.
        'unit-disallowed-list': [
          ['px', 'rem', 'em', 'ms', 's'],
          { ignoreMediaFeatureNames: { rem: ['width'] }, message: useToken },
        ],
        'color-no-hex': [true, { message: useToken }],
        'color-named': ['never', { message: useToken }],
        'function-disallowed-list': [
          [
            'rgb',
            'rgba',
            'hsl',
            'hsla',
            'hwb',
            'lab',
            'lch',
            'oklab',
            'oklch',
            'color',
            'cubic-bezier',
          ],
          { message: useToken },
        ],
        'declaration-property-value-allowed-list': [
          {
            '/^(font|font-family|font-weight|z-index)$/': [
              '/^var\\(--product-/',
              'inherit',
            ],
          },
          { message: useToken },
        ],
      },
    },
  ],
};
