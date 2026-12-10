import { createMarkdownProcessor, type AstroMarkdownOptions } from '@astrojs/markdown-remark';
import rehypeExpressiveCode from 'rehype-expressive-code';
import remarkDirective from 'remark-directive';
import striptags from 'striptags';
import expressiveCodeConfig from '~~/ec.config.mjs';
import { cachedMarkdown } from '~/lib/code/markdownCache';
import { remarkTabs } from './remarkPlugins';
import { autolinkHeadings } from '~/components/HeadingAnchor/autolinkHeadings';
import { callouts, figureAroundCodeBlocks, scrollBoxAroundTables } from './rehypePlugins';

export const config: AstroMarkdownOptions = {
  syntaxHighlight: false,
  remarkPlugins: [remarkDirective, remarkTabs],
  rehypePlugins: [
    figureAroundCodeBlocks,
    scrollBoxAroundTables,
    autolinkHeadings,
    callouts,
    [rehypeExpressiveCode, expressiveCodeConfig],
  ],
  remarkRehype: {},
  gfm: true,
  smartypants: false,
};

const processorPromise = createMarkdownProcessor(config);

// The HTML of a text. A text with code blocks comes from the cache of the
// page (`~/lib/code/markdownCache`).
function render(content: string) {
  return cachedMarkdown('docs', content, async () => {
    const processor = await processorPromise;
    return (await processor.render(content)).code;
  });
}

export async function markdown(content: string) {
  return new HTMLString(await render(content));
}

export async function inlineMarkdown(content: string) {
  const code = await render(content);
  return new HTMLString(
    code.indexOf('<p>') === 0 && code.indexOf('</p>') === code.length - 4
      ? code.slice(3, -4)
      : code,
  );
}

export async function markdownToPlainText(content: string) {
  return striptags((await markdown(content)).toString());
}

export class HTMLString extends String {
  get [Symbol.toStringTag]() {
    return 'HTMLString';
  }
}
