import type { APIRoute } from 'astro';
import { hasMarketingConsent, visitorCountry } from '~/lib/consent';
import { bannerScript, trackingScript } from '~/lib/cookieConsent';

// Usage:
// <script type="text/javascript" src="https://www.datocms.com/landing-pages/cookieConsent.js"></script>

const headers = {
  'content-type': 'application/javascript',
  'surrogate-control': 'no-store, max-age=0',
};

export const GET: APIRoute = async ({ cookies, request }) => {
  const country = visitorCountry(request);
  const consented = hasMarketingConsent(request, cookies);

  return new Response(
    [
      `/* c:${country ?? '?'},a:${consented ? 'y' : 'n'} */`,
      consented ? trackingScript : bannerScript,
    ].join('\n'),
    { headers },
  );
};
