/**
 * HTML to Markdown Converter for llmstxt.org spec
 *
 * Adapted from LLMFeeder browser extension by @jatinkrmalik
 * https://github.com/jatinkrmalik/LLMFeeder
 */

import { parseHTML } from 'linkedom';
import TurndownService from 'turndown';

interface SidebarLink {
  title: string;
  url: string;
}

interface SidebarData {
  sectionTitle: string;
  links: SidebarLink[];
}

/**
 * Convert HTML string to Markdown
 * @param htmlString - The HTML content to convert
 * @param url - The source URL of the page (for absolute URL conversion)
 * @returns Markdown string
 */
export function convertHtmlToMarkdown(htmlString: string, url: string): string {
  // Parse HTML with linkedom
  const { document } = parseHTML(withoutUnusedMarkup(htmlString));

  // Extract sidebar data before cleaning (sidebar will be removed during cleaning)
  const sidebarData = extractSidebarData(document, url);

  // Extract content based on scope
  const content: HTMLElement = extractMainContent(document);

  // Rewrite elements carrying data-datocms-as-tag to the requested tag,
  // so downstream cleanup and turndown rules treat them as that tag.
  applyAsTagOverrides(content);
  narrowLinks(content);

  // Clean the content before conversion
  cleanContent(content);

  // Give the Markdown the title that the page declares
  applyMarkdownTitle(document, content);

  // Make URLs absolute
  makeUrlsAbsolute(content, url);

  // Lift <script type="text/markdown"> bodies out of the DOM before turndown
  // runs. Turndown's own `collapseWhitespace` pre-pass would otherwise
  // collapse newlines inside the rawtext body — and that pass fires before
  // any custom rule can intercept the node.
  const placeholders = extractPreRenderedMarkdown(content);

  // Convert to Markdown using TurndownService
  const turndownService = configureTurndownService();

  let markdown = turndownService.turndown(content);

  markdown = restorePreRenderedMarkdown(markdown, placeholders);

  if (!markdown || markdown.trim() === '') {
    throw new Error('Conversion resulted in empty markdown');
  }

  // Append sidebar links if any
  // Skip if all links are just anchors to the same URL (current page)
  if (sidebarData.links.length > 0) {
    const currentPageUrl = new URL(url).href.replace(/\/?$/, '.md');
    const allLinksAreSameUrl = sidebarData.links.every((link: SidebarLink) => {
      // Remove hash from link URL for comparison
      const linkUrlWithoutHash = link.url.split('#')[0];
      return linkUrlWithoutHash === currentPageUrl;
    });

    if (!allLinksAreSameUrl) {
      markdown += `\n\n## Related content in "${sidebarData.sectionTitle}"\n\n`;
      sidebarData.links.forEach((link: SidebarLink) => {
        markdown += `- [${link.title}](${link.url})\n`;
      });
    }
  }

  // Post-process the markdown
  return postProcessMarkdown(markdown);
}

/*
 * The time of the conversion comes from the size of the DOM. A page of the
 * docs with many code blocks has more than 2 MB of HTML, and most of it is
 * markup that the Markdown does not use:
 *
 * - The `<svg>` elements. `cleanContent` removes them.
 * - The span around each token of a code block of Expressive Code. The
 *   Markdown keeps only the text of the code.
 *
 * Thus remove this markup from the text before the parse. The Markdown stays
 * the same. A token span with an element in it does not match and stays.
 */
const SVG_ELEMENT = /<svg\b[^>]*>[\s\S]*?<\/svg>/g;
const CODE_TOKEN_SPAN = /<span style="--0:[^"]*"(?: data-token="[^"]*")?>([^<]*)<\/span>/g;

export function withoutUnusedMarkup(html: string) {
  return html.replace(SVG_ELEMENT, '').replace(CODE_TOKEN_SPAN, '$1');
}

/**
 * Extract links and title from aside#sidebar element
 * Only extract links that appear after the h6 element
 */
function extractSidebarData(document: Document, baseUrl: string): SidebarData {
  const sidebar = document.querySelector('aside#sidebar');
  if (!sidebar) {
    return { sectionTitle: 'Related content', links: [] };
  }

  // Extract the h6 title if present
  const h6Element = sidebar.querySelector('h6');
  const sectionTitle = h6Element?.textContent?.trim() || 'Related content';

  const links: SidebarLink[] = [];
  const baseUrlObj = new URL(baseUrl);

  // If there's no h6, collect all links; otherwise only collect links after the h6
  let collectLinks = !h6Element;
  const allElements = sidebar.querySelectorAll('*');

  allElements.forEach((element) => {
    // Start collecting links after we encounter the h6
    if (element.tagName === 'H6') {
      collectLinks = true;
      return;
    }

    // The links below the navigation of the group are not related content
    if (element.closest('[data-datocms-nomd]')) {
      return;
    }

    // Only collect links if we've passed the h6 (or if there was no h6)
    if (collectLinks && element.tagName === 'A') {
      const linkElement = element as HTMLAnchorElement;
      const href = linkElement.getAttribute('href');
      const title = linkElement.textContent?.trim();

      if (href && title) {
        try {
          const absoluteUrl = new URL(href, baseUrl);

          // For internal links (same origin), add .md to the pathname
          // unless the pathname already has a file extension
          if (absoluteUrl.origin === baseUrlObj.origin) {
            const hasExtension = /\.[^/.]+$/.test(absoluteUrl.pathname);
            if (!hasExtension) {
              absoluteUrl.pathname = absoluteUrl.pathname + '.md';
            }
          }

          links.push({
            title,
            url: absoluteUrl.href,
          });
        } catch (e) {
          // Invalid URL, skip
        }
      }
    }
  });

  return { sectionTitle, links };
}

/**
 * Extract the content of the page. Each layout marks it with
 * `data-datocms-md-root`.
 */
function extractMainContent(document: Document): HTMLElement {
  const root = document.querySelector('[data-datocms-md-root]');
  if (!root) {
    throw new Error('The page has no element with data-datocms-md-root');
  }

  const container = document.createElement('div');
  container.innerHTML = root.innerHTML;
  return container;
}

/**
 * Pull each `<script type="text/markdown">` out of the DOM and replace it
 * with a placeholder div whose only content is a unique token. The token
 * survives turndown verbatim; we substitute the stored markdown back in
 * after turndown has run. This bypasses turndown's `collapseWhitespace`
 * pre-pass, which would otherwise eat the newlines inside the rawtext body.
 */
interface MarkdownPlaceholder {
  content: string;
  fenced: boolean;
}

function extractPreRenderedMarkdown(content: HTMLElement): Map<string, MarkdownPlaceholder> {
  const placeholders = new Map<string, MarkdownPlaceholder>();
  const scripts = content.querySelectorAll('script[type="text/markdown"]');
  scripts.forEach((script, i) => {
    const token = `LLMTXTMDPLACEHOLDER${i}${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
    const raw = script.textContent ?? '';
    // Reverse the `</script>` -> `<\/script>` escape applied at emit time
    // (needed so the closer doesn't end the rawtext element prematurely).
    const fenced = (script as HTMLElement).dataset.fenced === 'true';
    placeholders.set(token, {
      content: raw.replace(/<\\\/script>/gi, '</script>').trim(),
      fenced,
    });
    const placeholder = content.ownerDocument.createElement('div');
    placeholder.textContent = token;
    script.parentNode?.replaceChild(placeholder, script);
  });
  return placeholders;
}

function restorePreRenderedMarkdown(
  markdown: string,
  placeholders: Map<string, MarkdownPlaceholder>,
): string {
  let result = markdown;
  for (const [token, { content, fenced }] of placeholders) {
    const restored = fenced
      ? content
          .split('\n')
          .map((line) => `    ${line}`)
          .join('\n')
      : content;
    result = result.replace(token, `\n\n${restored}\n\n`);
  }
  return result;
}

/**
 * Replace elements that declare `data-datocms-as-tag="<tag>"` with a new
 * element of the requested tag, preserving children and other attributes.
 */
function applyAsTagOverrides(content: HTMLElement): void {
  const elements = Array.from(content.querySelectorAll('[data-datocms-as-tag]'));

  for (const el of elements) {
    const asTag = el.getAttribute('data-datocms-as-tag')?.trim().toLowerCase();
    if (!asTag || asTag === el.tagName.toLowerCase()) {
      el.removeAttribute('data-datocms-as-tag');
      continue;
    }

    el.removeAttribute('data-datocms-as-tag');
    retag(el, asTag);
  }
}

/**
 * A row can be one large link that holds a date, a title and tags. In Markdown
 * the link must hold only its text. `data-datocms-link-text` marks that text.
 */
function narrowLinks(content: HTMLElement): void {
  const texts = Array.from(content.querySelectorAll('[data-datocms-link-text]'));

  for (const text of texts) {
    const row = text.closest('a');
    if (!row) continue;

    const link = text.ownerDocument.createElement('a');
    link.setAttribute('href', row.getAttribute('href') ?? '');
    while (text.firstChild) link.appendChild(text.firstChild);
    text.appendChild(link);
    retag(row, 'span');
  }
}

/**
 * Replace an element with a new element of a different tag. The new element
 * keeps the children and the attributes.
 */
function retag(el: Element, tag: string): void {
  const replacement = el.ownerDocument.createElement(tag);
  for (const attr of Array.from(el.attributes)) {
    replacement.setAttribute(attr.name, attr.value);
  }
  while (el.firstChild) replacement.appendChild(el.firstChild);
  el.parentNode?.replaceChild(replacement, el);
}

/**
 * The hero headline of a page is a sentence, and llms-txt uses the H1 as the
 * title of the page in its index. A page can declare a shorter title with
 * `<meta name="datocms-md-title">`. The title becomes the H1, and the H1 of
 * the page becomes an H2.
 */
function applyMarkdownTitle(document: Document, content: HTMLElement): void {
  const meta = document.querySelector('meta[name="datocms-md-title"]');
  const title = meta?.getAttribute('content')?.trim();
  if (!title) return;

  const pageHeading = content.querySelector('h1');
  if (pageHeading) retag(pageHeading, 'h2');

  const heading = content.ownerDocument.createElement('h1');
  heading.textContent = title;
  content.insertBefore(heading, content.firstChild);
}

/**
 * The muted run of a headline continues the sentence on the page, but it is
 * not part of the title. Move it to a paragraph after the heading.
 */
function moveSublinesOutOfHeadings(content: HTMLElement): void {
  const sublines = Array.from(content.querySelectorAll('[data-datocms-subline]'));

  for (const subline of sublines) {
    const heading = subline.closest('h1, h2, h3, h4, h5, h6');
    if (!heading) continue;

    const paragraph = subline.ownerDocument.createElement('p');
    while (subline.firstChild) paragraph.appendChild(subline.firstChild);
    subline.parentNode?.removeChild(subline);
    heading.parentNode?.insertBefore(paragraph, heading.nextSibling);
  }
}

/**
 * A grid of cards is a list whose items have headings. Markdown then indents
 * each heading below a bullet, and a consumer that reads a heading from the
 * start of a line does not find it. Change these lists to plain blocks.
 */
function flattenListsOfHeadings(content: HTMLElement): void {
  const lists = Array.from(content.querySelectorAll('ul, ol'));

  for (const list of lists) {
    const items = Array.from(list.children).filter((child) => child.tagName === 'LI');
    if (!items.some((item) => item.querySelector('h1, h2, h3, h4, h5, h6'))) continue;

    for (const item of items) retag(item, 'div');
    retag(list, 'div');
  }
}

/**
 * Clean the HTML content before conversion
 */
function cleanContent(content: HTMLElement): void {
  // Replace videos with placeholder
  const videos = content.querySelectorAll(
    'video, video-player, iframe[src*="youtube"], iframe[src*="vimeo"]',
  );
  videos.forEach((video) => {
    const placeholder = content.ownerDocument.createTextNode('(Video content)');
    video.parentNode?.replaceChild(placeholder, video);
  });

  // A link that holds only an image opens the large image. Keep the image only.
  const links = content.querySelectorAll('a');
  links.forEach((link) => {
    const image = link.querySelector('img, picture');
    if (image && !link.textContent?.trim()) {
      link.parentNode?.replaceChild(image, link);
    }
  });

  // Replace images with placeholder
  const images = content.querySelectorAll('img, picture');
  images.forEach((image) => {
    const placeholder = content.ownerDocument.createTextNode('(Image content)');
    image.parentNode?.replaceChild(placeholder, image);
  });

  // Remove elements that shouldn't be included
  const elementsToRemove = [
    'script:not([type="text/markdown"])',
    'style',
    'noscript',
    'iframe',
    'nav',
    'footer',
    'svg',
    '[data-datocms-noindex]',
    '[data-datocms-nomd]',
  ];

  // Remove unwanted elements
  elementsToRemove.forEach((selector) => {
    const elements = content.querySelectorAll(selector);
    elements.forEach((element) => {
      element.parentNode?.removeChild(element);
    });
  });

  normalizeCodeLines(content);

  // Fix expressive-code line breaks: each .ec-line div should become a separate line
  // Add a newline marker after each code line div before removing gutters
  const codeLines = content.querySelectorAll('.ec-line');
  codeLines.forEach((line) => {
    const codeDiv = line.querySelector('.code');
    if (codeDiv) {
      // Add a text node with newline after the code content
      const newline = content.ownerDocument.createTextNode('\n');
      codeDiv.appendChild(newline);
    }
  });

  // Remove the line number gutters of expressive-code
  const lineNumberGutters = content.querySelectorAll('.gutter');
  lineNumberGutters.forEach((element) => {
    element.parentNode?.removeChild(element);
  });

  // Remove empty paragraphs and divs
  const emptyElements = content.querySelectorAll('p:empty, div:empty');
  emptyElements.forEach((element) => {
    element.parentNode?.removeChild(element);
  });

  moveSublinesOutOfHeadings(content);
  flattenListsOfHeadings(content);

  normalizeWhitespace(content);

  // A screen reader does not read an aria-hidden element, thus it is not
  // content of the page: the pictures of the product, the decorations, the
  // copies for motion. A space replaces it, because a separator (" · ") can
  // be aria-hidden, and the words on its two sides must not join. This step
  // comes after normalizeWhitespace, which removes a text node of only
  // spaces at the start of an element.
  content.querySelectorAll('[aria-hidden="true"]').forEach((element) => {
    element.replaceWith(content.ownerDocument.createTextNode(' '));
  });
}

/**
 * Make the text of a code block whose lines have `data-datocms-code-line`
 * (`CodeTokens`). The browser does not show the white space of the
 * template in these blocks (CSS), but the text of the block has it. Thus,
 * in such a block, remove each text node of only white space with a line
 * break in it: the code is split into lines, thus no token has a line
 * break. Then remove the line numbers (aria-hidden) and end each line
 * with a line break.
 */
function normalizeCodeLines(content: HTMLElement): void {
  const doc = content.ownerDocument;
  for (const pre of content.querySelectorAll('pre')) {
    const lines = pre.querySelectorAll('[data-datocms-code-line]');
    if (lines.length === 0) continue;

    const walker = doc.createTreeWalker(pre, 4 /* NodeFilter.SHOW_TEXT */);
    const template: Node[] = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (/^\s*\n\s*$/.test(node.textContent ?? '')) {
        template.push(node);
      }
    }
    for (const node of template) node.parentNode?.removeChild(node);

    for (const line of lines) {
      line.querySelectorAll('[aria-hidden="true"]').forEach((element) => element.remove());
      line.appendChild(doc.createTextNode('\n'));
    }
  }
}

/**
 * Collapse insignificant whitespace text nodes in the DOM, similar to how a
 * browser treats whitespace when rendering. This stops turndown from being
 * misled by source indentation (e.g. flipping list items between tight and
 * loose, or treating cell content as paragraphs). Content inside <pre>,
 * <code>, <textarea>, <script>, <style> is left untouched.
 */
function normalizeWhitespace(content: HTMLElement): void {
  const PRESERVE = new Set(['PRE', 'CODE', 'TEXTAREA', 'SCRIPT', 'STYLE']);
  const BLOCK = new Set([
    'ADDRESS',
    'ARTICLE',
    'ASIDE',
    'BLOCKQUOTE',
    'BODY',
    'BR',
    'CANVAS',
    'DD',
    'DETAILS',
    'DIALOG',
    'DIV',
    'DL',
    'DT',
    'FIELDSET',
    'FIGCAPTION',
    'FIGURE',
    'FOOTER',
    'FORM',
    'H1',
    'H2',
    'H3',
    'H4',
    'H5',
    'H6',
    'HEADER',
    'HR',
    'LI',
    'MAIN',
    'NAV',
    'OL',
    'P',
    'PRE',
    'SECTION',
    'SUMMARY',
    'TABLE',
    'TBODY',
    'TD',
    'TH',
    'THEAD',
    'TFOOT',
    'TR',
    'UL',
    'VIDEO',
  ]);

  const inPreserved = (node: Node): boolean => {
    let p: Node | null = node.parentNode;
    while (p) {
      if (p.nodeType === 1 && PRESERVE.has((p as Element).tagName)) return true;
      p = p.parentNode;
    }
    return false;
  };

  const isBlock = (node: Node | null): boolean =>
    !!node && node.nodeType === 1 && BLOCK.has((node as Element).tagName);

  // Snapshot text nodes first — mutating during the walk would skip siblings
  const textNodes: Text[] = [];
  const walker = content.ownerDocument.createTreeWalker(content, 4 /* SHOW_TEXT */);
  let n: Node | null;
  while ((n = walker.nextNode())) textNodes.push(n as Text);

  for (const t of textNodes) {
    if (inPreserved(t)) continue;
    const text = t.textContent ?? '';
    if (/^\s*$/.test(text)) {
      const prev = t.previousSibling;
      const next = t.nextSibling;
      if (!prev || !next || isBlock(prev) || isBlock(next)) {
        t.parentNode?.removeChild(t);
      } else {
        t.textContent = ' ';
      }
    } else {
      t.textContent = text.replace(/\s+/g, ' ');
    }
  }
}

/**
 * Resolve an href against a base URL, and for same-origin docs paths without
 * a file extension append `.md` (so internal cross-doc links point to the
 * markdown twin). Returns the original href unchanged on parse failure.
 */
export function resolveDocsHref(href: string, baseUrl: string): string {
  try {
    const baseUrlObj = new URL(baseUrl);
    const absoluteUrl = new URL(href, baseUrl);
    if (absoluteUrl.origin === baseUrlObj.origin) {
      const hasExtension = /\.[^/.]+$/.test(absoluteUrl.pathname);
      if (!hasExtension) {
        absoluteUrl.pathname = absoluteUrl.pathname + '.md';
      }
    }
    return absoluteUrl.href;
  } catch {
    return href;
  }
}

/**
 * Make all URLs in the content absolute
 */
function makeUrlsAbsolute(content: HTMLElement, baseUrl: string): void {
  // Convert links
  const links = content.querySelectorAll('a[href]');
  links.forEach((link) => {
    const href = link.getAttribute('href');
    if (href) {
      // Remove anchor links (empty links with only hash fragments)
      // These are typically heading anchors that aren't useful in markdown
      const textContent = link.textContent?.trim();
      if (!textContent || textContent === '') {
        link.parentNode?.removeChild(link);
        return;
      }

      link.setAttribute('href', resolveDocsHref(href, baseUrl));
    }
  });
}

/**
 * Configure the TurndownService
 */
function configureTurndownService(): TurndownService {
  const turndownService = new TurndownService({
    headingStyle: 'atx', // Use # style headings
    hr: '---', // Use --- for horizontal rules
    bulletListMarker: '-', // Use - for bullet lists
    codeBlockStyle: 'fenced', // Use ``` style code blocks
    emDelimiter: '*', // Use * for emphasis
  });

  // Improve code block handling
  turndownService.addRule('fencedCodeBlock', {
    filter: function (node) {
      return (
        node.nodeName === 'PRE' && node.firstChild !== null && node.firstChild.nodeName === 'CODE'
      );
    },
    replacement: function (_content, node) {
      const preNode = node as HTMLElement;
      const codeNode = preNode.firstChild as HTMLElement;

      const languageIdentifier = preNode.getAttribute('data-language') || '';

      return (
        '\n\n```' +
        languageIdentifier +
        '\n' +
        codeNode.textContent?.replace(/\n$/, '') +
        '\n```\n\n'
      );
    },
  });

  addTableSupport(turndownService);

  // Add callout support
  turndownService.addRule('callouts', {
    filter: function (node) {
      return node.nodeName === 'DIV' && node.hasAttribute('data-callout-type');
    },
    replacement: function (_content, node) {
      const calloutType =
        (node as HTMLElement).getAttribute('data-callout-type')?.toUpperCase() || 'NOTE';
      const titleElement = (node as HTMLElement).querySelector('[data-callout-title]');
      const contentElement = (node as HTMLElement).querySelector('[data-callout-content]');

      const title = titleElement?.textContent?.trim() || '';

      // Convert callout content HTML to markdown to preserve formatting
      let calloutContent = '';
      if (contentElement) {
        // Use turndownService to convert the content HTML, preserving formatting
        calloutContent = turndownService.turndown(contentElement.innerHTML).trim();
      }

      // Format as GitHub-style alert
      let result = `\n\n> [!${calloutType === 'NEUTRAL' ? 'NOTE' : calloutType}]`;
      if (title) {
        result += ` ${title}`;
      }
      result += '\n';

      // Add content lines, each prefixed with "> "
      if (calloutContent) {
        const lines = calloutContent.split('\n');
        lines.forEach((line) => {
          result += `> ${line}\n`;
        });
      }

      result += '\n';
      return result;
    },
  });

  // Definition list term -> render as a heading so glossary-style content
  // gets a proper structure in markdown
  turndownService.addRule('definitionTerm', {
    filter: 'dt',
    replacement: function (content) {
      const text = content.trim();
      if (!text) return '';
      return `\n\n### ${text}\n\n`;
    },
  });

  // Definition list description -> render as a paragraph
  turndownService.addRule('definitionDescription', {
    filter: 'dd',
    replacement: function (content) {
      const text = content.trim();
      if (!text) return '';
      return `${text}\n\n`;
    },
  });

  // Compare-page "take" <dd>: when a description-list pair carries a
  // data-compare-product attribute, collapse it into a single
  // bold-prefixed paragraph so each side reads as "**Product:** text".
  // Must be registered AFTER definitionDescription so turndown picks this
  // more specific rule first.
  turndownService.addRule('compareProductTake', {
    filter: function (node) {
      return node.nodeName === 'DD' && node.hasAttribute('data-compare-product');
    },
    replacement: function (content, node) {
      const product = (node as HTMLElement).getAttribute('data-compare-product') || '';
      const trimmed = content.trim();
      if (!trimmed) return '';
      return `\n\n**${product}:** ${trimmed}\n\n`;
    },
  });

  // Add details/summary support (expandable/collapsible sections)
  turndownService.addRule('details', {
    filter: function (node) {
      return node.nodeName === 'DETAILS';
    },
    replacement: function (_content, node) {
      const detailsElement = node as HTMLElement;
      const summaryElement = detailsElement.querySelector('summary');

      // Extract summary text (plain text, no markdown)
      const summaryText = summaryElement?.textContent?.trim() || 'Details';

      // Get all content except the summary element
      const contentContainer = detailsElement.cloneNode(true) as HTMLElement;
      const summaryToRemove = contentContainer.querySelector('summary');
      if (summaryToRemove && summaryToRemove.parentNode) {
        summaryToRemove.parentNode.removeChild(summaryToRemove);
      }

      // Convert the remaining content to markdown
      let detailsContent = turndownService.turndown(contentContainer.innerHTML).trim();

      // Check if details element has 'open' attribute
      const isOpen = detailsElement.hasAttribute('open');
      const openAttr = isOpen ? ' open' : '';

      // Format as HTML tags with markdown content inside
      let result = `\n\n<details${openAttr}>\n<summary>${summaryText}</summary>\n\n`;
      if (detailsContent) {
        result += detailsContent + '\n\n';
      }
      result += '</details>\n\n';

      return result;
    },
  });

  // Replace <time data-datocms-llm-date> with ISO-based marker
  turndownService.addRule('llmDate', {
    filter: function (node) {
      return node.nodeName === 'TIME' && node.hasAttribute('data-datocms-llm-date');
    },
    replacement: function (_content, node) {
      const iso = (node as HTMLElement).getAttribute('datetime') || '';
      return `[date: ${iso}]`;
    },
  });

  return turndownService;
}

/**
 * Add table support to TurndownService
 */
function addTableSupport(turndownService: TurndownService): void {
  turndownService.addRule('tableCell', {
    filter: ['th', 'td'],
    replacement: function (cellContent) {
      // Collapse newlines so block-level descendants (e.g. <div>) don't
      // break the row layout in GFM tables.
      return ' ' + cellContent.trim().replace(/\s*\n+\s*/g, ' ') + ' |';
    },
  });

  // Pass through thead/tbody/tfoot without surrounding blank lines —
  // otherwise turndown treats them as block elements and inserts a blank
  // line between the header-separator row and the first body row.
  turndownService.addRule('tableSection', {
    filter: ['thead', 'tbody', 'tfoot'],
    replacement: (content) => content,
  });

  turndownService.addRule('tableRow', {
    filter: 'tr',
    replacement: function (content, node) {
      let output = '|' + content + '\n';

      // Add header row separator
      if ((node as HTMLElement).parentNode?.nodeName === 'THEAD') {
        const cells = (node as HTMLElement).querySelectorAll('th, td');
        output +=
          '|' +
          Array.from(cells)
            .map(() => ' --- |')
            .join('') +
          '\n';
      }

      return output;
    },
  });

  turndownService.addRule('table', {
    filter: 'table',
    replacement: function (content) {
      return '\n\n' + content + '\n\n';
    },
  });
}

/**
 * Post-process the markdown output
 */
function postProcessMarkdown(markdown: string): string {
  // Remove excessive blank lines (more than 2 in a row)
  markdown = markdown.replace(/\n{3,}/g, '\n\n');

  // Ensure proper spacing around headings
  markdown = markdown.replace(/([^\n])(\n#{1,6} )/g, '$1\n\n$2');

  // Collapse blank lines between adjacent list items (turndown can emit
  // "loose" items with surrounding whitespace; force them tight)
  markdown = markdown.replace(/(\n[*\-+] +[^\n]+)\n\s*\n(?=[*\-+] +)/g, '$1\n');

  return markdown.trim();
}
