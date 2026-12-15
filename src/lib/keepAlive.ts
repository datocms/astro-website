/*
 * `cloudflare:workers` loads with this module, not at the first call. With an
 * `await` between the call and `waitUntil`, the response can go out first: the
 * Worker then stops and the work is lost. Outside a Worker (a script, a test)
 * there is no such module, and a promise runs to its end.
 */
export const workerRuntime = await import('cloudflare:workers').catch(() => undefined);

/**
 * Keeps the Worker alive after the response, until the promise settles. Use it
 * for each promise that can continue after the response. It returns the same
 * promise: the caller handles the result and the error.
 */
export function keepAlive<T>(promise: Promise<T>): Promise<T> {
  workerRuntime?.waitUntil(promise.catch(() => undefined));
  return promise;
}
