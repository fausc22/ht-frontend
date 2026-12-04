/**
 * Fast, file-scoped checks for the pre-commit hook. Types, unit tests, build and
 * E2E run in CI and through the npm scripts, never here.
 *
 * @type {import('lint-staged').Configuration}
 */
const config = {
  '*.{ts,tsx,js,mjs,cjs}': ['eslint --fix --max-warnings=0 --no-warn-ignored', 'prettier --write'],
  '*.{json,css,md,yml,yaml}': 'prettier --write',
};

export default config;
