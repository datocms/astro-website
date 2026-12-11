import { describe, expect, it } from 'vitest';
import { convertHtmlToMarkdown, withoutUnusedMarkup } from './converter';

const token = (text: string, attributes = ' data-token="keyword"') =>
  `<span style="--0:#7B34D9;--1:#CA9EE6"${attributes}>${text}</span>`;

const page = `<html><body><main data-datocms-md-root>
<h1>Title <svg viewBox="0 0 24 24"><path d="M0 0"></path></svg></h1>
<p>A <a href="/docs">link <svg><title>icon</title></svg></a> and <span style="color: red">text</span>.</p>
<div class="expressive-code"><figure class="frame"><pre data-language="ts"><code><div class="ec-line"><div class="gutter"><div class="ln" aria-hidden="true">1</div></div><div class="code">${token('const')}${token(' a ', '')}${token('=')} ${token('&lt;b&gt;')}</div></div><div class="ec-line"><div class="gutter"><div class="ln" aria-hidden="true">2</div></div><div class="code">${token('call')}()</div></div></code></pre></figure></div>
</main></body></html>`;

describe('withoutUnusedMarkup', () => {
  it('removes the svg elements and the spans of the code tokens', () => {
    const html = withoutUnusedMarkup(page);
    expect(html).not.toContain('<svg');
    expect(html).not.toContain('--0:');
    expect(html).toContain('<div class="code">const a = &lt;b&gt;</div>');
  });

  it('keeps the other spans', () => {
    expect(withoutUnusedMarkup(page)).toContain('<span style="color: red">text</span>');
  });

  it('keeps a token span that has an element in it', () => {
    const html = token('<b>x</b>');
    expect(withoutUnusedMarkup(html)).toBe(html);
  });

  it('gives the same Markdown as the full HTML', () => {
    const url = 'https://www.datocms.com/docs/page';
    const markdown = convertHtmlToMarkdown(page, url);
    expect(markdown).toContain('const a = <b>\ncall()');
    expect(convertHtmlToMarkdown(withoutUnusedMarkup(page), url)).toBe(markdown);
  });
});
