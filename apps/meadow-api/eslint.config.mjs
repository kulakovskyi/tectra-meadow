import baseConfig from '../../eslint.config.mjs';

export default [
  { ignores: ['**/dist', '**/.wrangler'] },
  ...baseConfig,
  {
    files: ['**/*.ts'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },
];
