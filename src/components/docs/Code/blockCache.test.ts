import { expect, test } from 'vitest';
import { joinTags, splitTags } from './blockCache';

test('a block gives its tags and gets them again', () => {
  const tags =
    '<link rel="stylesheet" href="/_astro/ec.tfeht.css"><script type="module" src="/_astro/ec.0vx5m.js"></script>';
  const block = '<div class="expressive-code"><figure class="frame"></figure></div>';
  const first = `<div class="expressive-code">${tags}<figure class="frame"></figure></div>`;

  expect(splitTags(first)).toEqual({ tags, block });
  expect(splitTags(block)).toEqual({ tags: '', block });
  expect(joinTags(block, tags)).toBe(first);
});
