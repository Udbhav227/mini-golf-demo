import { BALL, WORLD } from "../config.js";

/** Turns a pointer drag (mouse or touch) into a shot. Emits "aim:shoot" on release. */
export class AimController {
  enabled = false;
  current = null;
  #origin = null;
  constructor(canvas, bus) {
    this.canvas = canvas;
    this.bus = bus;
    canvas.addEventListener("pointerdown", (e) => this.#down(e));
    canvas.addEventListener(
      "pointermove",
      (e) => this.#origin && this.#drag(this.#toWorld(e)),
    );
    canvas.addEventListener("pointerup", () => this.fire());
    canvas.addEventListener("pointercancel", () => this.cancel());
  }
  cancel() {
    this.current = null;
    this.#origin = null;
  }
  fire() {
    const shot = this.current;
    this.cancel();
    if (shot && shot.power >= BALL.minPower) this.bus.emit("aim:shoot", shot);
  }
  #toWorld(e) {
    const r = this.canvas.getBoundingClientRect();
    return [
      ((e.clientX - r.left) * WORLD.width) / r.width,
      ((e.clientY - r.top) * WORLD.height) / r.height,
    ];
  }
  #down(e) {
    if (!this.enabled) return;
    this.canvas.setPointerCapture(e.pointerId);
    this.#origin = this.#toWorld(e);
    this.#drag(this.#origin);
  }
  /** Shot direction = from the pointer back to where the drag started; power = drag length. */
  #drag([x, y]) {
    const vx = this.#origin[0] - x,
      vy = this.#origin[1] - y,
      len = Math.hypot(vx, vy) || 1;
    this.current = {
      dx: vx / len,
      dy: vy / len,
      power: Math.min(len, BALL.dragMax) / BALL.dragMax,
    };
  }
}
