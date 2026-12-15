import { stripStega } from '@datocms/astro';

/*
 * In draft mode each string of the CMS ends with the stega of Content Link:
 * hundreds of characters with no width, some of them places where a line can
 * break. In a heading with `text-wrap: balance` they break the title in short
 * pieces. Thus such an element prints `stripStega(value)` and gives the value
 * with its stega to `data-datocms-content-link-source`: click-to-edit reads it
 * there (see `PluginInline`).
 *
 * The value for `data-datocms-content-link-source`: the value when it has
 * stega, else undefined. Thus the public site has no copy of the text in the
 * attribute.
 */
export function stegaSource(value: string): string | undefined {
  return stripStega(value) === value ? undefined : value;
}
