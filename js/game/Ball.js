import { BALL } from "../config.js";

export class Ball {
  constructor() {
    this.reset(0, 0);
  }
  reset(x, y) {
    Object.assign(this, { x, y, vx: 0, vy: 0 });
  }
  get speed() {
    return Math.hypot(this.vx, this.vy);
  }
  launch(dx, dy, power) {
    this.vx = dx * power * BALL.maxSpeed;
    this.vy = dy * power * BALL.maxSpeed;
  }
  stop() {
    this.vx = this.vy = 0;
  }
}
