import { stripStega } from '@datocms/astro';
import type { Element, Root } from 'hast';
import { fromHtml } from 'hast-util-from-html';
import { selectAll } from 'hast-util-select';
import { toHtml } from 'hast-util-to-html';
import { toString } from 'hast-util-to-string';
import { untrustedMarkdownToHtml } from '~/components/Markdown/utils';
import { tableOfContentsItems, type TableOfContentsItem } from '~/components/TableOfContents';

export interface Readme {
  /** The HTML of the README, ready for Prose. Empty when the README has no text. */
  html: string;
  /** The links of the table of contents. Empty when the README has few headings. */
  toc: TableOfContentsItem[];
}

const HEADING = /^h([1-6])$/;

function level(node: Element) {
  return Number(HEADING.exec(node.tagName)?.[1] ?? 0);
}

interface GitHubRepository {
  /** `owner/name` */
  path: string;
  /** The branch, or `HEAD` when the URL does not give one. */
  ref: string;
  /** The directory of the README in the repository, with no slash at the ends. */
  directory: string;
}

/**
 * The repository of a GitHub URL: `https://github.com/owner/name`, with an
 * optional `/tree/<branch>/<directory>` and `#readme`. Null for other URLs.
 */
export function githubRepository(url: string | null | undefined): GitHubRepository | null {
  if (!url) return null;
  // In draft mode a string of the CMS ends with the characters of Content Link.
  const clean = stripStega(url);
  const match =
    /^https?:\/\/(?:www\.)?github\.com\/([^/#?]+\/[^/#?]+?)(?:\.git)?(?:\/tree\/([^/#?]+)((?:\/[^#?]*)?))?\/?(?:[#?].*)?$/.exec(
      clean,
    );
  if (!match) return null;
  return {
    path: match[1]!,
    ref: match[2] ?? 'HEAD',
    directory: (match[3] ?? '').replace(/^\/+|\/+$/g, ''),
  };
}

/** True for a path such as `docs/x.md` or `./LICENSE`: not a URL, an anchor or an absolute path. */
function isRelative(url: string) {
  return !/^([a-z][a-z0-9+.-]*:|\/|#)/i.test(url);
}

/** The GitHub URL of a relative path of a README: `blob` shows the file, `raw` gives its bytes. */
function repositoryFileUrl(
  repository: GitHubRepository,
  kind: 'blob' | 'raw',
  relativePath: string,
) {
  const base = `https://github.com/${repository.path}/${kind}/${repository.ref}/${
    repository.directory ? `${repository.directory}/` : ''
  }`;
  return new URL(relativePath, base).href;
}

/** The first element of the tree, at the top level. */
function firstElement(tree: Root) {
  return tree.children.find((child): child is Element => child.type === 'element');
}

/**
 * Makes a README fit a page (a plugin, a starter). The README comes from a
 * repository, thus its form is not known, and its HTML is not trusted:
 *
 * - The first heading goes when it is an h1 at the top: it is usually the
 *   name of the project, and the hero already shows the name.
 * - The headings move, thus the highest one is an h2. The h1 of the page
 *   stays the name of the project.
 * - The table of contents gets the h2 and h3 headings.
 * - The images load lazily.
 * - A relative link or image goes to the file in the repository, when
 *   `repositoryUrl` is a GitHub URL. On the page, the browser resolves it
 *   against the URL of the page, and it gives a 404.
 */
export async function prepareReadme(
  markdown: string | null | undefined,
  { repositoryUrl }: { repositoryUrl?: string | null } = {},
): Promise<Readme> {
  if (!markdown?.trim()) return { html: '', toc: [] };

  const tree = fromHtml(await untrustedMarkdownToHtml(markdown), { fragment: true });

  const first = firstElement(tree);
  if (first && level(first) === 1) {
    tree.children.splice(tree.children.indexOf(first), 1);
  }

  const headings = selectAll('h1, h2, h3, h4, h5, h6', tree);
  const top = Math.min(...headings.map(level));
  const shift = headings.length > 0 ? 2 - top : 0;

  for (const heading of headings) {
    heading.tagName = `h${Math.min(6, level(heading) + shift)}`;
  }

  // autolinkHeadings gives each heading its id.
  const toc = headings.flatMap((heading) => {
    const id = heading.properties['id'];
    const text = toString(heading).trim();
    const headingLevel = level(heading);
    return typeof id === 'string' && text && headingLevel <= 3
      ? [{ id, text, level: headingLevel }]
      : [];
  });

  for (const image of selectAll('img', tree)) {
    image.properties['loading'] = 'lazy';
    image.properties['decoding'] = 'async';
  }

  const repository = githubRepository(repositoryUrl);
  if (repository) {
    for (const link of selectAll('a[href]', tree)) {
      const href = link.properties['href'];
      if (typeof href === 'string' && isRelative(href)) {
        link.properties['href'] = repositoryFileUrl(repository, 'blob', href);
      }
    }
    for (const image of selectAll('img[src]', tree)) {
      const src = image.properties['src'];
      if (typeof src === 'string' && isRelative(src)) {
        image.properties['src'] = repositoryFileUrl(repository, 'raw', src);
      }
    }
  }

  // In draft mode the README ends with the invisible characters of Content
  // Link. They are not content.
  const hasContent = stripStega(toString(tree)).trim() !== '' || selectAll('img', tree).length > 0;
  const html = hasContent ? toHtml(tree) : '';

  return { html, toc: tableOfContentsItems(toc) };
}
