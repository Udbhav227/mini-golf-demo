import { BALL, PHYSICS } from "../config.js";
import { closestPointOnSegment, distance } from "../core/math.js";

/** Fixed-step physics. step() returns what happened: "rolling", "stopped" or "sunk". */
export class Physics {
  step(ball, level) {
    ball.x += ball.vx * PHYSICS.step;
    ball.y += ball.vy * PHYSICS.step;
    this.#applyFriction(ball);
    for (const seg of level.segments) this.#collideSegment(ball, seg);
    if (this.#isCaptured(ball, level)) return "sunk";
    return ball.speed < BALL.stopSpeed ? "stopped" : "rolling";
  }

  #applyFriction(ball) {
    const k = Math.max(0, 1 - PHYSICS.friction * PHYSICS.step);
    ball.vx *= k;
    ball.vy *= k;
  }

  /** Circle vs line segment: push the ball out of the wall and reflect its velocity. */
  #collideSegment(ball, seg) {
    const p = closestPointOnSegment(seg, ball.x, ball.y);
    let nx = ball.x - p.x,
      ny = ball.y - p.y;
    const d = Math.hypot(nx, ny);
    if (d >= BALL.radius) return;
    if (d < 1e-6) {
      nx = -(seg.by - seg.ay);
      ny = seg.bx - seg.ax;
      const m = Math.hypot(nx, ny);
      nx /= m;
      ny /= m;
    } else {
      nx /= d;
      ny /= d;
    }
    ball.x = p.x + nx * BALL.radius;
    ball.y = p.y + ny * BALL.radius;
    const vn = ball.vx * nx + ball.vy * ny;
    if (vn >= 0) return;
    const k = (1 + BALL.wallBounce) * vn;
    ball.vx -= k * nx;
    ball.vy -= k * ny;
  }

  #isCaptured(ball, level) {
    return (
      distance(ball.x, ball.y, ...level.hole) < PHYSICS.holeRadius &&
      ball.speed < PHYSICS.captureSpeed
    );
  }
}
