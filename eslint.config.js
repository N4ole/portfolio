import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['node_modules/**', '.lighthouseci/**', '_site/**'] },
  js.configs.recommended,
  {
    files: ['assets/js/**/*.js'],
    languageOptions: { ecmaVersion: 2024, sourceType: 'module', globals: globals.browser },
    rules: { 'no-unused-vars': ['error', { argsIgnorePattern: '^_' }] },
  },
  {
    files: ['tools/**/*.mjs', 'eslint.config.js', '*.cjs', 'lighthouserc.cjs'],
    languageOptions: { ecmaVersion: 2024, sourceType: 'module', globals: globals.node },
  },
  {
    files: ['*.cjs'],
    languageOptions: { sourceType: 'commonjs' },
  },
];
