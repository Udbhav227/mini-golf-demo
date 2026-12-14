import { WORLD, BALL, PHYSICS, RENDER_SCALE } from "../config.js";

const COLOR = {
  rough: "#2f6b45",
  grass: "#6cc070",
  wood: "#8b5a2b",
  woodDark: "#5d3a17",
  woodLight: "#b07a40",
  sand: "#e8d198",
  sandDark: "#c9ad6a",
  foam: "rgba(255,255,255,.85)",
  red: "#e53935",
  redDark: "#8e1b1b",
};

/** Draws one frame from a read-only snapshot. Flat shapes plus simple textures; no animation, no game logic. */
export class Renderer {
  #ctx;
  constructor(canvas) {
    canvas.width = WORLD.width * RENDER_SCALE;
    canvas.height = WORLD.height * RENDER_SCALE;
    this.#ctx = canvas.getContext("2d");
    this.#ctx.scale(RENDER_SCALE, RENDER_SCALE);
  }

  draw({ level, ball, t, aim }) {
    this.#board(level);
    this.#sand(level);
    this.#water(level);
    this.#hole(level);
    this.#walls(level);
    this.#bumpers(level);
    this.#movers(level, t);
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

  /** Sand: beige rectangle with a darker edge and scattered grains. */
  #sand(level) {
    const ctx = this.#ctx;
    level.sand.forEach((r) => {
      ctx.fillStyle = COLOR.sand;
      ctx.fillRect(...r);
      ctx.fillStyle = COLOR.sandDark;
      for (let x = r[0] + 4; x < r[0] + r[2] - 3; x += 7) {
        for (let y = r[1] + 4; y < r[1] + r[3] - 3; y += 7) {
          if (Math.sin(x * 12.9 + y * 78.2) > 0.2)
            ctx.fillRect(
              x + Math.sin(x * 3.7 + y) * 2,
              y + Math.cos(y * 2.3 + x) * 2,
              1.7,
              1.7,
            );
        }
      }
      ctx.strokeStyle = COLOR.sandDark;
      ctx.lineWidth = 3;
      ctx.strokeRect(r[0] + 1.5, r[1] + 1.5, r[2] - 3, r[3] - 3);
    });
  }

  /** Water: blue gradient, foam edge and wavy highlight lines. */
  #water(level) {
    const ctx = this.#ctx;
    level.water.forEach((r) => {
      const grad = ctx.createLinearGradient(
        r[0],
        r[1],
        r[0] + r[2],
        r[1] + r[3],
      );
      grad.addColorStop(0, "#52aaf5");
      grad.addColorStop(1, "#2870c0");
      ctx.fillStyle = grad;
      ctx.fillRect(...r);
      ctx.strokeStyle = "rgba(255,255,255,.45)";
      ctx.lineWidth = 1.5;
      for (let y = r[1] + 12; y < r[1] + r[3] - 4; y += 14) {
        ctx.beginPath();
        for (let x = r[0] + 2; x <= r[0] + r[2] - 2; x += 6) {
          const yy = y + Math.sin(x * 0.15 + y) * 2;
          x === r[0] + 2 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
        }
        ctx.stroke();
      }
      ctx.strokeStyle = COLOR.foam;
      ctx.lineWidth = 3;
      ctx.strokeRect(r[0] + 1.5, r[1] + 1.5, r[2] - 3, r[3] - 3);
    });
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

  /** Bumper: rubber dome (radial gradient), white ring with studs, highlight. */
  #bumpers(level) {
    const ctx = this.#ctx;
    level.bumpers.forEach(({ x, y, r }) => {
      ctx.fillStyle = "rgba(0,0,0,.25)";
      ctx.beginPath();
      ctx.arc(x + 3, y + 4, r, 0, 7);
      ctx.fill();
      const dome = ctx.createRadialGradient(
        x - r * 0.3,
        y - r * 0.3,
        r * 0.1,
        x,
        y,
        r,
      );
      dome.addColorStop(0, "#ffd54f");
      dome.addColorStop(0.55, "#ff8f00");
      dome.addColorStop(1, "#d84315");
      ctx.fillStyle = dome;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = "#fff";
      for (let i = 0; i < 8; i++) {
        // studs on the ring
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.arc(
          x + Math.cos(a) * r * 0.72,
          y + Math.sin(a) * r * 0.72,
          1.6,
          0,
          7,
        );
        ctx.fill();
      }
      ctx.strokeStyle = "rgba(120,30,0,.6)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, r * 0.42, 0, 7);
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.55)";
      ctx.beginPath();
      ctx.ellipse(x - r * 0.35, y - r * 0.4, r * 0.22, r * 0.12, -0.6, 0, 7);
      ctx.fill();
    });
  }

  /** Moving obstacles: plain red bars with a white centre line. */
  #movers(level, t) {
    const ctx = this.#ctx;
    ctx.lineCap = "round";
    level.movers.forEach((m) => {
      const s = m.segmentAt(t);
      ctx.strokeStyle = COLOR.redDark;
      ctx.lineWidth = s.h * 2 + 3;
      ctx.beginPath();
      ctx.moveTo(s.ax, s.ay);
      ctx.lineTo(s.bx, s.by);
      ctx.stroke();
      ctx.strokeStyle = COLOR.red;
      ctx.lineWidth = s.h * 2;
      ctx.stroke();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 8]);
      ctx.stroke();
      ctx.setLineDash([]);
      if (m.hub) {
        ctx.fillStyle = "#333";
        ctx.beginPath();
        ctx.arc(m.hub.x, m.hub.y, 6, 0, 7);
        ctx.fill();
      }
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
