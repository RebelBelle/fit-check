export default {
  extends: ['stylelint-config-standard-scss'],
  ignoreFiles: ['dist/**', 'node_modules/**', 'tokens/build/**'],
  plugins: ['stylelint-declaration-strict-value', 'stylelint-order'],
  rules: {
    'max-nesting-depth': 3,
    'order/properties-alphabetical-order': true,
  },
  overrides: [
    {
      files: ['src/components/**/*.scss'],
      rules: {
        'scale-unlimited/declaration-strict-value': [
          ['/color$/', 'border-radius', 'box-shadow', 'font-size', 'padding'],
          {
            expandShorthand: true,
            ignoreKeywords: ['transparent', 'currentColor', 'inherit', 'none'],
            ignoreValues: [0],
            ignoreVariables: true,
            message: 'Use a design token (var(--product-*)).',
          },
        ],
      },
    },
  ],
};
