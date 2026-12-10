import { createMarkdownProcessor, type AstroMarkdownOptions } from '@astrojs/markdown-remark';
import rehypeExpressiveCode from 'rehype-expressive-code';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import expressiveCodeConfig from '~~/ec.config.mjs';
import { cachedMarkdown } from '~/lib/code/markdownCache';
import { autolinkHeadings } from '~/components/HeadingAnchor/autolinkHeadings';
import { callouts, figureAroundCodeBlocks, scrollBoxAroundTables } from './rehypePlugins';

const config: AstroMarkdownOptions = {
  syntaxHighlight: false,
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

/*
 * The processor for a text that we did not write (the README of a plugin).
 * First the HTML of the author becomes elements (rehypeRaw), and the
 * sanitizer removes the unsafe ones (the GitHub rules). Then the other
 * plugins add their own markup (the anchors, the code blocks), and the
 * sanitizer does not remove it. The code of a code span or a code block is
 * text, thus its `<` stays a `<`.
 */
const untrustedProcessorPromise = createMarkdownProcessor({
  ...config,
  rehypePlugins: [rehypeRaw, rehypeSanitize, ...(config.rehypePlugins ?? [])],
});

// A text with code blocks comes from the cache of the page
// (`~/lib/code/markdownCache`).
export async function markdownToHtml(content: string): Promise<string> {
  return cachedMarkdown('site', content, async () => {
    const processor = await processorPromise;
    return (await processor.render(content)).code;
  });
}

/** Like markdownToHtml, for a text that we did not write: the unsafe HTML goes. */
export async function untrustedMarkdownToHtml(content: string): Promise<string> {
  return cachedMarkdown('untrusted', content, async () => {
    const processor = await untrustedProcessorPromise;
    return (await processor.render(content)).code;
  });
}
