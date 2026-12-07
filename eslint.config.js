import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    rules: {
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]', argsIgnorePattern: '^[A-Z_]' }],
    },
  },
  {
    // serverless API routes and build config run on Node
    files: ['api/**/*.js', 'vite.config.js'],
    languageOptions: { globals: globals.node },
  },
  {
    // SQL injection guard: values reach Postgres only through sql`... ${value}` (sent as parameters).
    // The string-building forms are refused, so nobody can paste visitor input into a query.
    files: ['api/**/*.js'],
    rules: {
      'no-restricted-syntax': ['error',
        { selector: "MemberExpression[object.name='sql'][property.name=/^(unsafe|query)$/]", message: 'Use the sql`...` tagged template so every value is a parameter.' },
        { selector: "CallExpression[callee.name='sql']", message: 'Call sql only as a tagged template: sql`... ${value}`.' }
      ],
    },
  },
])
