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
    const result = sandboxImageEndpointResponse(imageResponse('image/svg+xml', scriptedSvg));

    expect(result.headers.get('content-security-policy')).toBe(SANDBOX_CSP);
    expect(result.headers.get('x-content-type-options')).toBe('nosniff');
  });

  it('serves the SVG itself unchanged', async () => {
    const result = sandboxImageEndpointResponse(imageResponse('image/svg+xml', scriptedSvg));

    expect(result.status).toBe(200);
    expect(await result.text()).toBe(scriptedSvg);
    expect(result.headers.get('content-type')).toBe('image/svg+xml');
    expect(result.headers.get('cache-control')).toBe('public, max-age=31536000');
  });

  it('sandboxes every response, whatever its type or status', async () => {
    const responses = [
      imageResponse('image/webp'),
      imageResponse('image/png'),
      new Response('Forbidden', { status: 403 }),
      new Response('Internal Server Error', { status: 500 }),
    ];

    for (const response of responses) {
      const result = sandboxImageEndpointResponse(response);

      expect(result.status).toBe(response.status);
      expect(result.headers.get('content-security-policy')).toBe(SANDBOX_CSP);
      expect(result.headers.get('x-content-type-options')).toBe('nosniff');
    }
  });

  it('replaces a weaker policy that the response already has', () => {
    const response = imageResponse('image/svg+xml', scriptedSvg);
    response.headers.set('content-security-policy', 'frame-ancestors https://example.com');

    const result = sandboxImageEndpointResponse(response);

    expect(result.headers.get('content-security-policy')).toBe(SANDBOX_CSP);
  });

  // A response from `fetch()` has the same kind of headers as a response from
  // the cache of a Cloudflare Worker: `set()` throws on them.
  it('sandboxes a response whose headers cannot be changed', async () => {
    const response = await fetch(`data:image/svg+xml,${encodeURIComponent(scriptedSvg)}`);
    expect(() => response.headers.set('x-test', '1')).toThrow(TypeError);

    const result = sandboxImageEndpointResponse(response);

    expect(result.headers.get('content-security-policy')).toBe(SANDBOX_CSP);
    expect(result.headers.get('x-content-type-options')).toBe('nosniff');
    expect(result.headers.get('content-type')).toBe('image/svg+xml');
    expect(await result.text()).toBe(scriptedSvg);
  });

  it('gives back a response whose headers can still be changed', () => {
    const result = sandboxImageEndpointResponse(imageResponse('image/webp'));

    expect(() => result.headers.set('strict-transport-security', 'max-age=1')).not.toThrow();
  });
});
