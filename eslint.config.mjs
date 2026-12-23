import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores(['**/node_modules', '**/.next', '**/dist-app', '**/.expo', '**/next-env.d.ts']),
  js.configs.recommended,
  tseslint.configs.recommended,
]);
