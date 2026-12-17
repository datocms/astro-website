// Saves where the visitor comes from, for the signup form of the dashboard.
//
// cookieConsent.js sends this code only after the consent of the visitor, in
// the same script as the analytics. Do not run it before: the source goes on
// the account of the person, thus it needs the consent.
//
// `datoUtm` is the first source, `latestDatoUtm` is the latest one. The
// signup form reads both (apps/dashboard/src/utils/signupSource.ts of the web
// repository): keep the two files in step.
(() => {
  const FIRST = 'datoUtm';
  const LATEST = 'latestDatoUtm';

  // The UTMs of our own emails and links. They are not a source.
  const OWN_SOURCES = ['datocms', 'datocms_app'];

  const SEARCH_ENGINES = [
    // The second name is the Google app on Android.
    [
      'google',
      /^((www\.)?google\.(com?\.)?[a-z]{2,3}|com\.google\.android\.googlequicksearchbox)$/,
    ],
    ['bing', /^([a-z]+\.)?bing\.com$/],
    ['duckduckgo', /^([a-z]+\.)?duckduckgo\.com$/],
    ['yahoo', /^([a-z]+\.)*search\.yahoo\.(com|co\.jp)$/],
    ['ecosia', /^(www\.)?ecosia\.org$/],
    ['brave', /^search\.brave\.com$/],
    ['qwant', /^(www\.)?qwant\.com$/],
    ['startpage', /^(www\.)?startpage\.com$/],
    ['kagi', /^(www\.)?kagi\.com$/],
    ['yandex', /^(www\.)?(yandex\.[a-z.]+|ya\.ru)$/],
    ['baidu', /^(www\.)?baidu\.com$/],
    ['naver', /^search\.naver\.com$/],
  ];

  const AI_ASSISTANTS = [
    'chatgpt.com',
    'chat.openai.com',
    'claude.ai',
    'perplexity.ai',
    'gemini.google.com',
    'copilot.microsoft.com',
    'chat.deepseek.com',
    'chat.mistral.ai',
    'grok.com',
    'meta.ai',
  ];

  const withoutWww = (host) => host.replace(/^www\./, '');

  // A browser ignores a cookie of more than 4096 bytes, and a character can
  // take 12 bytes after the encoding. With these limits, the five texts of a
  // source always fit.
  const short = (text) => {
    const characters = Array.from((text || '').trim()).slice(0, 200);
    while (encodeURIComponent(characters.join('')).length > 600) characters.pop();
    return characters.join('');
  };

  const isOwnHost = (host) =>
    host === location.hostname || host === 'datocms.com' || host.endsWith('.datocms.com');

  const getCookie = (name) => {
    const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]+)'));
    return match ? match[1] : undefined;
  };

  // A cookie for the domain and all its subdomains: the site writes it and
  // the dashboard reads it. On localhost, the cookie has no domain.
  const setCookie = (name, source) => {
    const host = location.hostname;
    const domain =
      host.includes('.') && !/^[0-9.]+$/.test(host)
        ? ' domain=.' + host.split('.').slice(-2).join('.') + ';'
        : '';
    const expires = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toUTCString();
    document.cookie =
      name +
      '=' +
      encodeURIComponent(JSON.stringify(source)) +
      '; expires=' +
      expires +
      '; path=/;' +
      domain +
      ' samesite=none; secure';
  };

  // A cookie with one of our own sources does not count as a known source. A
  // cookie that starts with `{` is not encoded, and it can contain a `%`.
  const hasSource = (name) => {
    const value = getCookie(name);
    if (!value) return false;
    try {
      const { source } = JSON.parse(value.startsWith('{') ? value : decodeURIComponent(value));
      return Boolean(source) && !OWN_SOURCES.includes(source);
    } catch {
      return false;
    }
  };

  // The URL of the load. The router of the dashboard can change `location`
  // and remove the query before this code runs.
  const landingUrl = () => {
    const navigation = performance.getEntriesByType('navigation')[0];
    return new URL((navigation && navigation.name) || location.href);
  };

  const referrerHost = () => {
    try {
      return new URL(document.referrer).hostname;
    } catch {
      return '';
    }
  };

  const findSource = (params, referrer) => {
    const source = short(params.get('utm_source'));

    if (source) {
      if (OWN_SOURCES.includes(source)) return undefined;
      const campaign = short(params.get('utm_campaign'));
      return {
        source,
        // ChatGPT adds `utm_source=chatgpt.com` to its links, with no medium.
        medium:
          short(params.get('utm_medium')) || (AI_ASSISTANTS.includes(source) ? 'ai' : '(not set)'),
        ...(campaign && { campaign }),
      };
    }

    // Google Ads adds one of these parameters to each link.
    if (['gclid', 'gbraid', 'wbraid'].some((name) => params.has(name))) {
      return { source: 'google', medium: 'cpc' };
    }

    // The visitor was already on one of our sites: this page is not a landing.
    if (referrer && isOwnHost(referrer)) return undefined;

    if (!referrer) return { source: 'direct', medium: 'none' };

    const site = withoutWww(referrer);
    if (AI_ASSISTANTS.includes(site)) return { source: site, medium: 'ai' };

    const engine = SEARCH_ENGINES.find(([, pattern]) => pattern.test(referrer));
    if (engine) return { source: engine[0], medium: 'organic' };

    return { source: site, medium: 'referral' };
  };

  // An error here must not stop the analytics that follow in the same script.
  try {
    // Out of the GDPR countries the server does not read the choice, thus a
    // visitor who rejected the cookies and then travels gets this script.
    if (getCookie('cookies-accepted') === 'false') return;

    const url = landingUrl();
    const referrer = referrerHost();
    const found = findSource(url.searchParams, referrer);
    if (!found) return;

    const source = {
      ...found,
      // Only the domain and the path: a query can hold personal data.
      ...(referrer && !isOwnHost(referrer) && { referrer: short(referrer) }),
      landing_page: short(url.hostname + url.pathname),
    };

    if (!hasSource(FIRST)) setCookie(FIRST, source);

    // A direct visit does not replace a known source.
    if (source.source !== 'direct' || !hasSource(LATEST)) setCookie(LATEST, source);
  } catch (error) {
    console.error(error);
  }
})();
