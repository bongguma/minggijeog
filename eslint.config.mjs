import js from '@eslint/js';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
  globalIgnores(['**/node_modules', '**/.next', '**/dist-app', '**/.expo', '**/next-env.d.ts']),
  js.configs.recommended,
  ...nextVitals,
  ...nextTypescript,
  { settings: { next: { rootDir: 'apps/web' }, react: { version: '19.3' } } },
]);
