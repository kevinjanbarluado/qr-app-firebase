import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const keepOut = (other) => ({
  'no-restricted-imports': ['error', { patterns: [{ group: [`**/${other}/**`], message: `Do not ship ${other} code on this site.` }] }],
});

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, tseslint.configs.recommended, reactHooks.configs.flat.recommended],
    languageOptions: { globals: globals.browser },
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
  { files: ['scripts/*.mjs'], extends: [js.configs.recommended], languageOptions: { globals: globals.node } },
  { files: ['src/member/**'], rules: keepOut('admin') },
  { files: ['src/admin/**'], rules: keepOut('member') },
]);
