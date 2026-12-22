import { WORLD, BALL, PHYSICS, RENDER_SCALE } from "../config.js";

const COLOR = {
  rough: "#2f6b45",
  grass: "#6cc070",
  wood: "#8b5a2b",
  woodDark: "#5d3a17",
  woodLight: "#b07a40",
  red: "#e53935",
};

/** Draws one frame from a read-only snapshot. Flat shapes only; no animation, no game logic. */
export class Renderer {
  #ctx;
  constructor(canvas) {
    canvas.width = WORLD.width * RENDER_SCALE;
    canvas.height = WORLD.height * RENDER_SCALE;
    this.#ctx = canvas.getContext("2d");
    this.#ctx.scale(RENDER_SCALE, RENDER_SCALE);
  }

  draw({ level, ball, aim }) {
    this.#board(level);
    this.#hole(level);
    this.#walls(level);
    this.#ball(ball);
    this.#aim(aim, ball);
  }

  #board(level) {
    const ctx = this.#ctx;
    ctx.fillStyle = COLOR.rough;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);
    ctx.fillStyle = COLOR.grass;
    ctx.fillRect(60, 60, 680, 380);
    ctx.strokeStyle = "rgba(255,255,255,.7)";
    ctx.lineWidth = 2; // tee mark
    ctx.beginPath();
    ctx.arc(level.start[0], level.start[1], 16, 0, 7);
    ctx.stroke();
  }

  #hole(level) {
    const ctx = this.#ctx,
      [hx, hy] = level.hole;
    ctx.fillStyle = "#2a4a2a";
    ctx.beginPath();
    ctx.arc(hx, hy, PHYSICS.holeRadius + 2, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.arc(hx, hy, PHYSICS.holeRadius, 0, 7);
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx, hy - 36);
    ctx.stroke();
    ctx.fillStyle = COLOR.red;
    ctx.beginPath();
    ctx.moveTo(hx, hy - 36);
    ctx.lineTo(hx + 18, hy - 29);
    ctx.lineTo(hx, hy - 22);
    ctx.fill();
  }

  #walls(level) {
    const ctx = this.#ctx;
    level.walls.forEach((r) => {
      ctx.fillStyle = COLOR.wood;
      ctx.fillRect(...r);
      ctx.fillStyle = COLOR.woodLight;
      ctx.fillRect(r[0], r[1], r[2], 2);
      ctx.strokeStyle = COLOR.woodDark;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(...r);
    });
  }

  #ball(ball) {
    const ctx = this.#ctx;
    ctx.fillStyle = "rgba(0,0,0,.25)";
    ctx.beginPath();
    ctx.ellipse(
      ball.x + 2,
      ball.y + 3,
      BALL.radius,
      BALL.radius * 0.7,
      0,
      0,
      7,
    );
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, BALL.radius, 0, 7);
    ctx.fill();
    ctx.strokeStyle = "#9aa5ab";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  /** Aiming helper: a dotted line in the shot direction and a power bar above the ball. */
  #aim(aim, ball) {
    if (!aim) return;
    const ctx = this.#ctx,
      len = 40 + aim.power * 150;
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 3;
    ctx.setLineDash([2, 8]);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(ball.x, ball.y);
    ctx.lineTo(ball.x + aim.dx * len, ball.y + aim.dy * len);
    ctx.stroke();
    ctx.setLineDash([]);
    const x = ball.x - 30,
      y = ball.y - 26;
    ctx.fillStyle = "rgba(0,0,0,.5)";
    ctx.fillRect(x, y, 60, 8);
    ctx.fillStyle = `hsl(${120 - aim.power * 120},85%,50%)`;
    ctx.fillRect(x, y, 60 * aim.power, 8);
  }
}
