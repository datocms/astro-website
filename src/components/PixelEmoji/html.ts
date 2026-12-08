import { pixelEmojiDrawing, pixelEmojiViewBox } from './drawing';
import { pixelEmojiRim } from './rim';
import { emojiSegments } from './segments';

// The pass that draws the emojis of a page. It reads the HTML of a response
// and puts a pixel drawing in place of each emoji in the text. The character
// stays in the DOM, hidden: a crawler and a screen reader read it. An emoji
// without a drawing stays a character.
//
// The pass does not change the attributes, and the elements of SKIPPED with
// their content.
//
// The parser is the HTMLRewriter of the Workers runtime (`astro dev` has it
// too). Node does not have it: the unit tests cover `drawText`, and
// /dev/emoji-pass shows the pass on each rule.
//
// The classes of a drawing come from the attribute data-pixel-emoji of
// <body> (BaseLayout writes it). A page without the attribute does not have
// the styles of the drawings, thus the pass does not change it.
// This file must not import the styles, and the middleware must not import
// the barrel of the component: the build then moves the CSS of PixelEmoji
// out of the pages, into a file that no page loads.

/**
 * The elements that keep their emojis as characters:
 * - the elements whose content is not text of the page, or is code;
 * - the controls that show only text;
 * - the markup that is not HTML, and the islands (their markup must be the
 *   same as the render in the browser);
 * - `aria-hidden="true"`: a text that only decorates, such as a face;
 * - `data-no-pixel-emoji`: the opt-out;
 * - `visuallyHidden`: the character of an emoji that is already a drawing;
 * - `ProductScenesStage`: a picture of the product. The cms shows the
 *   emojis of the system.
 */
export const SKIPPED = [
  'head',
  'script',
  'style',
  'textarea',
  'iframe',
  'pre',
  'code',
  'kbd',
  'samp',
  'select',
  'option',
  'svg',
  'math',
  'template',
  'astro-island',
  '[aria-hidden="true"]',
  '[data-no-pixel-emoji]',
  '.visuallyHidden',
  '.ProductScenesStage',
].join(', ');

const HAS_EMOJI = /\p{RGI_Emoji}/v;

/** The part of the HTMLRewriter API that the pass uses. */
type RewriterElement = {
  getAttribute(name: string): string | null;
  onEndTag(handler: () => void): void;
};
type RewriterText = {
  readonly text: string;
  readonly lastInTextNode: boolean;
  remove(): void;
  replace(content: string, options: { html: boolean }): void;
};
type Rewriter = {
  on(
    selector: string,
    handlers: { element?(element: RewriterElement): void; text?(text: RewriterText): void },
  ): Rewriter;
  transform(response: Response): Response;
};
declare const HTMLRewriter: new () => Rewriter;

/** The markup of one emoji: the drawing, then the character, hidden. */
function emojiMarkup(emoji: string, drawn: string, classes: string): string {
  // emojiSegments gives only the emojis that have a drawing.
  const drawing = pixelEmojiDrawing(drawn) ?? '';
  return (
    `<span class="${classes}" data-trim aria-hidden="true">` +
    `<svg viewBox="${pixelEmojiViewBox(drawing, true)}" shape-rendering="crispEdges">${pixelEmojiRim(drawing)}${drawing}</svg>` +
    `</span><span class="visuallyHidden">${emoji}</span>`
  );
}

/**
 * Draws the emojis of a run of text. The text is HTML source (`&amp;`), and
 * it stays the same, character by character, around the drawings.
 */
export function drawText(text: string, classes: string): string {
  if (!HAS_EMOJI.test(text)) return text;
  return emojiSegments(text)
    .map((segment) =>
      segment.type === 'emoji' ? emojiMarkup(segment.value, segment.drawn, classes) : segment.value,
    )
    .join('');
}

/** Draws the emojis in the text of an HTML document. */
export async function drawPixelEmojis(html: string): Promise<string> {
  if (!HAS_EMOJI.test(html)) return html;

  // The classes of the drawings. Before <body>, and on a page without the
  // attribute, there are none: the text stays as it is.
  let classes: string | null = null;
  // The number of open elements of SKIPPED.
  let skipped = 0;
  // The parser can give a text node in many parts, and an emoji can be in
  // two of them. The parts collect here, and the last part writes them all.
  let buffer = '';

  const rewriter = new HTMLRewriter()
    .on('body', {
      element(element) {
        classes = element.getAttribute('data-pixel-emoji');
      },
    })
    .on(SKIPPED, {
      element(element) {
        skipped++;
        try {
          element.onEndTag(() => {
            skipped--;
          });
        } catch {
          // An element without content (<svg />) has no end tag.
          skipped--;
        }
      },
    })
    .on('*', {
      text(text) {
        if (skipped > 0 || !classes) return;
        buffer += text.text;
        if (!text.lastInTextNode) {
          text.remove();
          return;
        }
        text.replace(drawText(buffer, classes), { html: true });
        buffer = '';
      },
    });

  return rewriter.transform(new Response(html)).text();
}
