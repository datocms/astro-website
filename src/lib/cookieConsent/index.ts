import { LINKEDIN_PARTNER_ID } from 'astro:env/client';
import { CONSENT_COOKIE_NAME } from '~/lib/consent';
import { GOOGLE_ADS_ID } from '~/lib/googleAds';
import captureSignupSource from '~/lib/signupSource/capture.js?raw';
import bannerCss from './banner.css?raw';
import bannerHtml from './banner.html?raw';
import banner from './banner.js?raw';
import googleAds from './googleAds.js?raw';
import linkedin from './linkedin.js?raw';
import posthog from './posthog.js?raw';

// The files with `?raw` go to the browser as they are: Vite does not compile
// them. Thus they import nothing and use only syntax that the browsers know.

/** Puts a file in a block of its own, with the constants that it uses. */
function block(code: string, constants: Record<string, string> = {}) {
  const declarations = Object.entries(constants).map(
    ([name, value]) => `const ${name} = ${JSON.stringify(value)};`,
  );
  return ['{', ...declarations, code, '}'].join('\n');
}

/** What runs after the consent. */
export const trackingScript = [
  block(captureSignupSource),
  block(googleAds, { GOOGLE_ADS_ID }),
  ...(LINKEDIN_PARTNER_ID ? [block(linkedin, { LINKEDIN_PARTNER_ID })] : []),
  block(posthog),
].join('\n');

/** Asks for the consent, then runs the tracking script. */
export const bannerScript = block(banner, {
  CONSENT_COOKIE_NAME,
  TRACKING_SCRIPT: trackingScript,
  BANNER_HTML: bannerHtml,
  BANNER_CSS: bannerCss,
});
