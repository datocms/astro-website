/**
 * The auto-hide of a sticky header. The header hides when the visitor
 * scrolls down by HIDE_DISTANCE or more, and shows when the visitor scrolls
 * up by SHOW_DISTANCE or more. The show distance is long: a visitor who goes
 * back a few lines to read them again does not want the header. It stays at the top of the page and while it is pinned. A jump to
 * an anchor of the page does not show it: the header must not cover the
 * target.
 *
 * The result is data-header="hidden" or "shown" on <html>. The CSS of the
 * header moves it.
 */

const SHOW_DISTANCE = 100;
const HIDE_DISTANCE = 10;

interface Options {
  /** The custom element of the header. The keyboard focus in it shows the header. */
  header: HTMLElement;
  /** The height of the header at the top of the page. */
  threshold: number;
  /** The header does not hide while this is true. */
  pinned: () => boolean;
  /** Runs at the start and at each scroll. `scrolled`: the page scrolls more than the threshold. */
  onScroll?: (scrolled: boolean) => void;
  /**
   * Runs when the scroll position is final. After a reload, the browser
   * puts back the scroll position at the load event. Until then, the header
   * must have no transition, thus it does not move in front of the visitor.
   */
  onReady: () => void;
  /** Stops the listeners. */
  signal: AbortSignal;
}

export function autoHideHeader({ header, threshold, pinned, onScroll, onReady, signal }: Options) {
  const root = document.documentElement;
  // The start of the distance: the lowest point of the page since the header
  // hid, or the highest point since it showed.
  let turnY = window.scrollY;
  let frame = 0;
  let jumping = false;
  let jumpTimer = 0;

  const setHidden = (hidden: boolean) => {
    root.dataset.header = hidden ? 'hidden' : 'shown';
  };

  const update = () => {
    frame = 0;
    const y = Math.max(0, window.scrollY);
    const scrolled = y > threshold;
    onScroll?.(scrolled);

    if (!scrolled) {
      setHidden(false);
      turnY = y;
    } else if (jumping) {
      if (!pinned()) setHidden(true);
      turnY = y;
    } else if (root.dataset.header === 'hidden') {
      turnY = Math.max(turnY, y);
      if (turnY - y >= SHOW_DISTANCE) {
        setHidden(false);
        turnY = y;
      }
    } else {
      turnY = Math.min(turnY, y);
      if (y - turnY >= HIDE_DISTANCE) {
        if (!pinned()) setHidden(true);
        turnY = y;
      }
    }
  };

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  // A link to an anchor of this page starts a smooth scroll. The jump ends
  // with the scrollend event, or after 1.5 s in a browser without it.
  const endJump = () => {
    jumping = false;
    clearTimeout(jumpTimer);
  };
  const startJump = (event: Event) => {
    const link = (event.target as Element).closest('a[href*="#"]');
    if (!(link instanceof HTMLAnchorElement)) return;
    if (link.pathname !== location.pathname || !link.hash) return;
    jumping = true;
    clearTimeout(jumpTimer);
    jumpTimer = window.setTimeout(endJump, 1500);
  };

  root.addEventListener('click', startJump, { signal });
  window.addEventListener('scroll', schedule, { passive: true, signal });
  window.addEventListener('scrollend', endJump, { signal });
  // The keyboard focus goes into the hidden header: it shows.
  header.addEventListener('focusin', () => setHidden(false), { signal });
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(frame);
    clearTimeout(jumpTimer);
  });

  update();

  const ready = () => requestAnimationFrame(() => requestAnimationFrame(onReady));
  if (document.readyState === 'complete') ready();
  else window.addEventListener('load', ready, { once: true, signal });
}
