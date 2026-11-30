import { describe, expect, it } from 'vitest';
import { sandboxImageEndpointResponse } from './imageEndpoint';

const SANDBOX_CSP = "default-src 'none'; style-src 'unsafe-inline'; form-action 'none'; sandbox";

const scriptedSvg = '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>';

function imageResponse(contentType: string, body = 'bytes') {
  return new Response(body, {
    status: 200,
    headers: { 'Content-Type': contentType, 'Cache-Control': 'public, max-age=31536000' },
  });
}

describe('sandboxImageEndpointResponse', () => {
  it('sandboxes an SVG', () => {
    const response = imageResponse('image/svg+xml', scriptedSvg);

    sandboxImageEndpointResponse(response);

    expect(response.headers.get('content-security-policy')).toBe(SANDBOX_CSP);
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
  });

  it('serves the SVG itself unchanged', async () => {
    const response = imageResponse('image/svg+xml', scriptedSvg);

    sandboxImageEndpointResponse(response);

    expect(response.status).toBe(200);
    expect(await response.text()).toBe(scriptedSvg);
    expect(response.headers.get('content-type')).toBe('image/svg+xml');
    expect(response.headers.get('cache-control')).toBe('public, max-age=31536000');
  });

  it('sandboxes every response, whatever its type or status', () => {
    const responses = [
      imageResponse('image/webp'),
      imageResponse('image/png'),
      new Response('Forbidden', { status: 403 }),
      new Response('Internal Server Error', { status: 500 }),
    ];

    for (const response of responses) {
      sandboxImageEndpointResponse(response);

      expect(response.headers.get('content-security-policy')).toBe(SANDBOX_CSP);
      expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    }
  });

  it('replaces a weaker policy that the response already has', () => {
    const response = imageResponse('image/svg+xml', scriptedSvg);
    response.headers.set('content-security-policy', 'frame-ancestors https://example.com');

    sandboxImageEndpointResponse(response);

    expect(response.headers.get('content-security-policy')).toBe(SANDBOX_CSP);
  });
});
