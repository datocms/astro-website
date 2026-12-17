import { describe, expect, it } from 'vitest';
import capture from './capture.js?raw';

interface Visit {
  url: string;
  referrer?: string;
  cookies?: Record<string, string>;
  /** The URL after the router of the dashboard changes it. */
  currentUrl?: string;
}

/** Runs the script as a browser does, and gives the cookies that stay. */
function visit({ url, referrer = '', cookies = {}, currentUrl = url }: Visit) {
  const jar = { ...cookies };
  const written: string[] = [];
  const document = {
    referrer,
    get cookie() {
      return Object.entries(jar)
        .map(([name, value]) => `${name}=${value}`)
        .join('; ');
    },
    set cookie(line: string) {
      written.push(line);
      const pair = line.split(';')[0]!;
      const at = pair.indexOf('=');
      jar[pair.slice(0, at)] = pair.slice(at + 1);
    },
  };
  const performance = { getEntriesByType: () => [{ name: url }] };
  new Function('document', 'location', 'performance', capture)(
    document,
    new URL(currentUrl),
    performance,
  );
  const read = (name: string) => {
    const value = jar[name];
    if (!value) return undefined;
    return JSON.parse(value.startsWith('{') ? value : decodeURIComponent(value));
  };
  return { jar, written, first: read('datoUtm'), latest: read('latestDatoUtm') };
}

const astroPage = 'https://www.datocms.com/cms/astro-cms';
const landing_page = 'www.datocms.com/cms/astro-cms';

describe('the source of a visit', () => {
  it.each([
    [
      'UTMs',
      `${astroPage}?utm_source=newsletter&utm_medium=email&utm_campaign=a%3Bb`,
      '',
      { source: 'newsletter', medium: 'email', campaign: 'a;b', landing_page },
    ],
    [
      'UTMs with no medium',
      `${astroPage}?utm_source=podcast`,
      '',
      { source: 'podcast', medium: '(not set)', landing_page },
    ],
    [
      'the link of ChatGPT',
      `${astroPage}?utm_source=chatgpt.com`,
      '',
      { source: 'chatgpt.com', medium: 'ai', landing_page },
    ],
    [
      'a Google ad',
      `${astroPage}?gclid=abc`,
      'https://www.google.com/',
      { source: 'google', medium: 'cpc', referrer: 'www.google.com', landing_page },
    ],
    [
      'a Google search',
      astroPage,
      'https://www.google.co.uk/',
      { source: 'google', medium: 'organic', referrer: 'www.google.co.uk', landing_page },
    ],
    [
      'a search in the Google app on Android',
      astroPage,
      'android-app://com.google.android.googlequicksearchbox/',
      {
        source: 'google',
        medium: 'organic',
        referrer: 'com.google.android.googlequicksearchbox',
        landing_page,
      },
    ],
    [
      'a site with a name that starts as the one of Google',
      astroPage,
      'https://google.example.com/',
      {
        source: 'google.example.com',
        medium: 'referral',
        referrer: 'google.example.com',
        landing_page,
      },
    ],
    [
      'an AI assistant',
      astroPage,
      'https://www.perplexity.ai/search?q=secret',
      { source: 'perplexity.ai', medium: 'ai', referrer: 'www.perplexity.ai', landing_page },
    ],
    [
      'Gmail, which is not a search',
      astroPage,
      'https://mail.google.com/',
      {
        source: 'mail.google.com',
        medium: 'referral',
        referrer: 'mail.google.com',
        landing_page,
      },
    ],
    [
      'a different site',
      astroPage,
      'https://www.example.com/post?id=1',
      { source: 'example.com', medium: 'referral', referrer: 'www.example.com', landing_page },
    ],
    ['a direct visit', astroPage, '', { source: 'direct', medium: 'none', landing_page }],
  ])('saves %s', (_name, url, referrer, expected) => {
    const { first, latest } = visit({ url, referrer });
    expect(first).toEqual(expected);
    expect(latest).toEqual(expected);
  });

  it.each([
    ['our own emails', `${astroPage}?utm_source=datocms_app&utm_medium=email`, ''],
    ['our own links', `${astroPage}?utm_source=datocms&utm_medium=website`, ''],
    ['a click inside our sites', 'https://dashboard.datocms.com/signup', astroPage],
  ])('ignores %s', (_name, url, referrer) => {
    expect(visit({ url, referrer }).written).toEqual([]);
  });

  it('reads the UTMs after the router of the dashboard removes them', () => {
    const { first } = visit({
      url: 'https://dashboard.datocms.com/?utm_source=x&utm_medium=social',
      currentUrl: 'https://dashboard.datocms.com/login',
    });
    expect(first).toMatchObject({ source: 'x', landing_page: 'dashboard.datocms.com/' });
  });
});

describe('the first and the latest source', () => {
  const google = visit({ url: astroPage, referrer: 'https://www.google.com/' }).jar;

  it('keeps the first one and replaces the latest one', () => {
    const { first, latest } = visit({
      url: astroPage,
      referrer: 'https://chatgpt.com/',
      cookies: google,
    });
    expect(first.source).toBe('google');
    expect(latest.source).toBe('chatgpt.com');
  });

  it('does not replace a known source with a direct visit', () => {
    expect(visit({ url: astroPage, cookies: google }).written).toEqual([]);
  });

  it('replaces a first source that is one of ours', () => {
    const { first } = visit({
      url: astroPage,
      referrer: 'https://www.google.com/',
      cookies: { datoUtm: '{"source":"datocms_app","medium":"email","campaign":null}' },
    });
    expect(first.source).toBe('google');
  });
});

describe('a cookie that is not encoded', () => {
  const raw = '{"source":"promo","medium":"email","campaign":"50% off"}';

  it('counts as a known source', () => {
    const cookies = { datoUtm: raw, latestDatoUtm: raw };
    expect(visit({ url: astroPage, cookies }).written).toEqual([]);
  });
});

describe('the cookies', () => {
  it('fit in the limit of the browsers', () => {
    const long = encodeURIComponent('😀'.repeat(500));
    const { written } = visit({
      url: `${astroPage}/${long}?utm_source=${long}&utm_medium=${long}&utm_campaign=${long}`,
      referrer: `https://${'a'.repeat(60)}.example.com/`,
    });
    expect(written).toHaveLength(2);
    for (const line of written) expect(line.length).toBeLessThan(4096);
  });

  it('are for all the subdomains', () => {
    expect(visit({ url: astroPage }).written[0]).toContain('domain=.datocms.com;');
  });

  it('are not written after Reject', () => {
    const { written } = visit({ url: astroPage, cookies: { 'cookies-accepted': 'false' } });
    expect(written).toEqual([]);
  });
});
