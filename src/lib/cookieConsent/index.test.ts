import vm from 'node:vm';
import { describe, expect, it } from 'vitest';
import { bannerScript, trackingScript } from '.';

/** Runs a script as a browser does, in a page with the parts that it uses. */
function load(code: string, cookies: Record<string, string> = {}) {
  const jar = { ...cookies };
  const buttons: Record<string, () => void> = {};
  const scripts: { src?: string; textContent?: string }[] = [];

  const parent = {
    appendChild: (element: any) => add(element),
    insertBefore: (element: any) => add(element),
    removeChild: () => {},
  };
  const add = (element: any) => {
    element.parentNode = parent;
    if (element.tag === 'script') scripts.push(element);
  };

  const window: any = {
    URL,
    console,
    location: new URL('https://dashboard.datocms.com/signup?utm_source=x&utm_medium=cpc'),
    performance: { getEntriesByType: () => [] },
    document: {
      readyState: 'complete',
      referrer: '',
      head: parent,
      body: parent,
      createElement: (tag: string) => ({ tag, setAttribute: () => {}, appendChild: () => {} }),
      createTextNode: (text: string) => text,
      getElementsByTagName: () => [{ ...parent, parentNode: parent }],
      querySelector: (selector: string) => ({
        addEventListener: (_event: string, callback: () => void) => {
          buttons[selector.includes('consent]') ? 'accept' : 'reject'] = callback;
        },
      }),
      get cookie() {
        return Object.entries(jar)
          .map(([name, value]) => `${name}=${value}`)
          .join('; ');
      },
      set cookie(line: string) {
        const [, name, value] = line.match(/^([^=]+)=([^;]*)/)!;
        if (line.includes('max-age=0')) delete jar[name!];
        else jar[name!] = value!;
      },
    },
  };
  window.window = window;
  vm.runInNewContext(code, window);

  return { jar, buttons, scripts, window };
}

const old = { datoUtm: '{"source":"old"}', latestDatoUtm: '{"source":"old"}' };
const trackers = ['gtag', 'lintrk', 'posthog'];

describe('the banner', () => {
  it('keeps nothing on the device before the choice', () => {
    const { jar, scripts } = load(bannerScript, old);
    expect(jar).toEqual({});
    expect(scripts).toEqual([]);
  });

  it('keeps only the choice after Reject', () => {
    const { jar, buttons, scripts } = load(bannerScript, old);
    buttons.reject!();
    expect(jar).toEqual({ 'cookies-accepted': 'false' });
    expect(scripts).toEqual([]);
  });

  it('saves the source and starts the trackers after Accept', () => {
    const { jar, buttons, window } = load(bannerScript);
    buttons.accept!();
    expect(Object.keys(jar)).toEqual(['cookies-accepted', 'datoUtm', 'latestDatoUtm']);
    expect(Object.keys(window)).toEqual(expect.arrayContaining(trackers));
  });

  it('adds no inline script, which the dashboard blocks', () => {
    const { buttons, scripts } = load(bannerScript);
    buttons.accept!();
    expect(scripts.length).toBeGreaterThan(0);
    for (const script of scripts) {
      expect(script.src).toMatch(/^https:/);
      expect(script.textContent).toBeUndefined();
    }
  });

  it('does not ask again after a choice', () => {
    expect(load(bannerScript, { 'cookies-accepted': 'false' }).buttons).toEqual({});
    const accepted = load(bannerScript, { 'cookies-accepted': 'true' });
    expect(accepted.buttons).toEqual({});
    expect(Object.keys(accepted.window)).toEqual(expect.arrayContaining(trackers));
  });
});

describe('the tracking script', () => {
  it('saves the source and starts the trackers', () => {
    const { jar, window } = load(trackingScript);
    expect(Object.keys(jar)).toEqual(['datoUtm', 'latestDatoUtm']);
    expect(Object.keys(window)).toEqual(expect.arrayContaining(trackers));
  });
});
