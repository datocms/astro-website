import { describe, expect, it } from 'vitest';
import { looksLikeQuestion } from './looksLikeQuestion';

describe('looksLikeQuestion', () => {
  it.each([
    'How do I fetch content from DatoCMS?',
    'how to invalidate cache tags',
    "what's the difference between a model and a block",
    'can I use environments on the free plan',
    'is there a webhook for publish',
    "I can't see my locale in the editor",
    'my build trigger does not start',
    'cache tags?',
  ])('gives true for %j', (query) => {
    expect(looksLikeQuestion(query)).toBe(true);
  });

  it.each([
    '',
    'cache tags',
    'Structured Text',
    'structured text render custom block nextjs',
    'docs',
    'isr next.js',
    'how',
    'whatsapp integration',
    'TypeError: Cannot read properties of undefined',
  ])('gives false for %j', (query) => {
    expect(looksLikeQuestion(query)).toBe(false);
  });
});
