type CaptureOptions = { send_instantly?: boolean; transport?: 'sendBeacon' };

type PostHogLike = {
  capture: (event: string, properties?: Record<string, unknown>, options?: CaptureOptions) => void;
};

function getPostHog(): PostHogLike | null {
  if (typeof window === 'undefined') return null;
  const ph = (window as unknown as { posthog?: PostHogLike }).posthog;
  return ph && typeof ph.capture === 'function' ? ph : null;
}

export function capture(event: string, properties?: Record<string, unknown>): void {
  getPostHog()?.capture(event, properties);
}

/*
 * For an event that occurs immediately before the page unloads (a click on
 * a result). The browser sends a beacon after the unload, thus the event is
 * not lost with the queue of the page.
 */
export function captureBeforeUnload(event: string, properties?: Record<string, unknown>): void {
  getPostHog()?.capture(event, properties, { send_instantly: true, transport: 'sendBeacon' });
}

export function isPostHogReady(): boolean {
  return getPostHog() !== null;
}

export function makeSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sess_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}
