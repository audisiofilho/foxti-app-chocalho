// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const FRAMEWORK_PACKAGES = ['react', 'react/*', 'react-native', 'react-native-*', 'expo', 'expo-*'];
const OUTER_LAYERS = ['@/*', '**/app/*', '**/data/*', '**/features/*', '**/platform/*', '**/ui/*'];

export default tseslint.config(
  { ignores: ['.expo', 'android', 'dist', 'expo-env.d.ts', 'playwright-report', 'test-results'] },
  js.configs.recommended,
  tseslint.configs.strict,
  tseslint.configs.stylistic,
  {
    rules: {
      'no-console': 'error',
      eqeqeq: 'error',
      'max-lines': ['error', { max: 250, skipBlankLines: true, skipComments: true }],
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
    plugins: { 'react-hooks': reactHooks },
    rules: reactHooks.configs.recommended.rules,
  },
  {
    // A regra de negócio não conhece tela, banco nem relógio: quem chama passa os dados e a data.
    files: ['src/domain/**/*.ts'],
    ignores: ['src/domain/**/*.test.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: [...FRAMEWORK_PACKAGES, ...OUTER_LAYERS] }] },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: "NewExpression[callee.name='Date'][arguments.length=0]",
          message: 'O domínio não lê o relógio: receba a data por parâmetro.',
        },
        {
          selector: "MemberExpression[object.name='Date'][property.name='now']",
          message: 'O domínio não lê o relógio: receba a data por parâmetro.',
        },
        {
          selector: "MemberExpression[object.name='Math'][property.name='random']",
          message: 'O domínio não sorteia: receba o valor por parâmetro.',
        },
      ],
    },
  },
  {
    // Só dados e desenhos: dividir em pedaços não ajuda quem lê.
    files: ['src/sample/sample-cows.ts'],
    rules: { 'max-lines': 'off' },
  },
  {
    // O Expo carrega o plugin com require.
    files: ['plugins/**/*.js'],
    languageOptions: { globals: globals.node, sourceType: 'commonjs' },
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
  {
    files: ['scripts/**/*.mjs', '*.mjs', '*.config.{ts,mts}'],
    languageOptions: { globals: globals.node },
    rules: { 'no-console': 'off' },
  },
);
