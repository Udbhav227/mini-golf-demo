export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const distance = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
export const pointInRect = ([x, y, w, h], px, py) =>
  px > x && px < x + w && py > y && py < y + h;

/** Turns [x, y, w, h] into four wall segments (thickness 0, not moving). */
export const rectSegments = ([x, y, w, h]) =>
  [
    [x, y, x + w, y],
    [x + w, y, x + w, y + h],
    [x + w, y + h, x, y + h],
    [x, y + h, x, y],
  ].map(([ax, ay, bx, by]) => ({
    ax,
    ay,
    bx,
    by,
    h: 0,
    w: 0,
    cx: 0,
    cy: 0,
    vx: 0,
    vy: 0,
  }));

export function closestPointOnSegment(seg, px, py) {
  const dx = seg.bx - seg.ax,
    dy = seg.by - seg.ay;
  const u = clamp(
    ((px - seg.ax) * dx + (py - seg.ay) * dy) / (dx * dx + dy * dy),
    0,
    1,
  );
  return { x: seg.ax + dx * u, y: seg.ay + dy * u };
}
