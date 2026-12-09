/** The `release` of the area whose bubble is kept now. */
let active: (() => void) | null = null;

/**
 * Keeps a bubble open while the pointer goes from its trigger to it. It is
 * the "safe triangle" of the menus of macOS, and `safePolygon` of Floating
 * UI, which is only in `@floating-ui/react`.
 *
 * When the pointer leaves `area`, the triangle goes from the point of exit
 * to the two corners of the side of `bubble` that is near this point. While
 * the pointer moves in the triangle, `hold(true)` keeps the bubble open.
 * When the pointer goes in the bubble, out of the triangle, or back in
 * `area`, or when it stops for `restMs`, `hold(false)` releases it.
 *
 * Put the bubble inside `area`: then the hover of `area` keeps the bubble
 * open when the pointer is on it. Only a mouse or a pen uses the triangle.
 *
 * @returns A function that removes the listeners.
 */
export function safeTriangle(
  area: HTMLElement,
  bubble: HTMLElement,
  hold: (on: boolean) => void,
  { restMs = 150 }: { restMs?: number } = {},
): () => void {
  let stop: (() => void) | null = null;

  const release = () => {
    stop?.();
    stop = null;
    if (active === release) active = null;
    hold(false);
  };

  const onLeave = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return;
    // On its way, the pointer can leave a cell that is under the bubble of
    // a different area. Only one bubble is kept at a time: the first one.
    if (active && active !== release) return;
    // A bubble with no box (display: none) has nothing to keep.
    const rect = bubble.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const exit = { x: event.clientX, y: event.clientY };
    const [a, b] = nearSide(rect, exit);
    if (!a || !b) return;

    release();
    active = release;
    hold(true);

    let restTimer = window.setTimeout(release, restMs);
    const controller = new AbortController();
    stop = () => {
      window.clearTimeout(restTimer);
      controller.abort();
    };

    document.addEventListener(
      'pointermove',
      (move) => {
        const point = { x: move.clientX, y: move.clientY };
        const now = bubble.getBoundingClientRect();
        // In the bubble, the hover of the area keeps it open.
        // Near the point of exit, a small jitter of the hand is not a turn.
        const near = Math.hypot(point.x - exit.x, point.y - exit.y) <= JITTER;
        if (inRect(point, now) || (!near && !inTriangle(point, exit, a, b))) {
          release();
          return;
        }
        window.clearTimeout(restTimer);
        restTimer = window.setTimeout(release, restMs);
      },
      { signal: controller.signal },
    );
  };

  area.addEventListener('pointerleave', onLeave);
  area.addEventListener('pointerenter', release);

  return () => {
    area.removeEventListener('pointerleave', onLeave);
    area.removeEventListener('pointerenter', release);
    release();
  };
}

type Point = { x: number; y: number };

/** The distance in px from the point of exit that is always safe. */
const JITTER = 4;

/** The two corners of the side of `rect` that faces `p`. */
function nearSide(rect: DOMRect, p: Point): [Point, Point] | [] {
  const { left, right, top, bottom } = rect;
  if (p.x < left)
    return [
      { x: left, y: top },
      { x: left, y: bottom },
    ];
  if (p.x > right)
    return [
      { x: right, y: top },
      { x: right, y: bottom },
    ];
  if (p.y < top)
    return [
      { x: left, y: top },
      { x: right, y: top },
    ];
  if (p.y > bottom)
    return [
      { x: left, y: bottom },
      { x: right, y: bottom },
    ];
  // The point is in the bubble.
  return [];
}

function inRect(p: Point, rect: DOMRect): boolean {
  return p.x >= rect.left && p.x <= rect.right && p.y >= rect.top && p.y <= rect.bottom;
}

/** True when `p` is in the triangle `a`, `b`, `c` or on its edges. */
function inTriangle(p: Point, a: Point, b: Point, c: Point): boolean {
  const side = (p1: Point, p2: Point, p3: Point) =>
    (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y);
  const d1 = side(p, a, b);
  const d2 = side(p, b, c);
  const d3 = side(p, c, a);
  const negative = d1 < 0 || d2 < 0 || d3 < 0;
  const positive = d1 > 0 || d2 > 0 || d3 > 0;
  return !(negative && positive);
}
