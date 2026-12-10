import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { expect, test } from 'vitest';
import { SHIKI_VERSION } from './highlight';

test('the keys of the highlight cache have the installed version of Shiki', () => {
  const file = createRequire(import.meta.url).resolve('shiki/package.json');
  const { version } = JSON.parse(readFileSync(file, 'utf8')) as { version: string };
  expect(SHIKI_VERSION).toBe(version);
});
