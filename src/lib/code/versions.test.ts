import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from 'vitest';
import { EXPRESSIVE_CODE_VERSION, SHIKI_VERSION } from './versions';

// Not all the packages export their package.json: read the files.
function installedVersion(name: string) {
  const file = resolve(process.cwd(), 'node_modules', name, 'package.json');
  return (JSON.parse(readFileSync(file, 'utf8')) as { version: string }).version;
}

test('the keys of the code cache have the installed version of Shiki', () => {
  expect(SHIKI_VERSION).toBe(installedVersion('shiki'));
});

test('the keys of the code cache have the installed version of Expressive Code', () => {
  expect(EXPRESSIVE_CODE_VERSION).toBe(installedVersion('astro-expressive-code'));
  expect(EXPRESSIVE_CODE_VERSION).toBe(installedVersion('rehype-expressive-code'));
});
