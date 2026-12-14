import { PHYSICS } from "../config.js";
import { StateMachine } from "../core/StateMachine.js";
import { menuView, holeCompleteView, scorecardView } from "../ui/views.js";
import { Ball } from "./Ball.js";
import { Level } from "./Level.js";
import { Session, describeStrokes } from "./Session.js";

/**
 * Orchestrator. Collaborators are injected through the constructor.
 * States: menu -> aim -> roll -> complete (then the next hole, or back to the menu).
 */
export class Game {
  t = 0;

  constructor({ bus, levelDefs, physics, aim, overlay }) {
    Object.assign(this, { bus, levelDefs, physics, aim, overlay });
    this.ball = new Ball();
    this.session = new Session(levelDefs.length);
    this.levelIndex = 0;
    this.sm = new StateMachine(this.#createStates());
    this.#bindEvents();
    this.#loadLevel(0);
    this.sm.go("menu");
  }

  update(dt) {
    this.sm.update(dt);
    this.t += dt;
  }

  /** Read-only snapshot for the renderer. */
  get frame() {
    return {
      level: this.level,
      ball: this.ball,
      t: this.t,
      aim: this.aim.current,
    };
  }

  #createStates() {
    return {
      menu: {
        enter: () => {
          this.#lockAim();
          this.overlay.show(menuView(), "menu");
        },
      },
      aim: {
        enter: () => {
          this.aim.enabled = true;
          this.overlay.hide();
        },
      },
      roll: {
        enter: () => this.#lockAim(),
        update: (dt) => this.#rollPhysics(dt),
      },
      complete: { enter: () => this.#showResult() },
    };
  }

  #lockAim() {
    this.aim.enabled = false;
    this.aim.cancel();
  }

  #bindEvents() {
    this.bus.on("ui:start", () => {
      this.session.reset();
      this.#startHole(0);
    });
    this.bus.on("ui:next", () => this.#startHole(this.levelIndex + 1));
    this.bus.on("aim:shoot", (shot) => this.#onShoot(shot));
  }

  #startHole(index) {
    this.session.startHole();
    this.#loadLevel(index);
    this.sm.go("aim");
  }

  #loadLevel(index) {
    this.levelIndex = index;
    this.level = new Level(this.levelDefs[index]);
    this.ball.reset(...this.level.start);
    this.t = 0;
    this.#syncHud();
  }

  #onShoot({ dx, dy, power }) {
    if (!this.sm.is("aim")) return;
    this.ball.launch(dx, dy, power);
    this.session.addStroke();
    this.#syncHud();
    this.sm.go("roll");
  }

  /** Runs as many fixed 1/240 s physics steps as fit in this frame. */
  #rollPhysics(dt) {
    const steps = Math.max(1, Math.round(dt / PHYSICS.step));
    for (let i = 0; i < steps && this.sm.is("roll"); i++) {
      const outcome = this.physics.step(
        this.ball,
        this.level,
        this.t + i * PHYSICS.step,
      );
      if (outcome === "water") this.#onWater();
      else if (outcome === "sunk") this.sm.go("complete");
      else if (outcome === "stopped") {
        this.ball.stop();
        this.sm.go("aim");
      }
    }
  }

  /** Water costs one stroke and the ball goes back to where it was shot from. */
  #onWater() {
    this.session.addStroke();
    this.ball.returnToLastSafe();
    this.#syncHud();
    this.sm.go("aim");
  }

  #showResult() {
    const { session, level, levelDefs } = this;
    session.finishHole(this.levelIndex);
    if (this.levelIndex < levelDefs.length - 1) {
      const label = describeStrokes(session.strokes, level.par);
      this.overlay.show(
        holeCompleteView({ label, strokes: session.strokes, par: level.par }),
      );
    } else {
      this.overlay.show(
        scorecardView({
          defs: levelDefs,
          scores: session.scores,
          total: session.total,
        }),
      );
    }
  }

  #syncHud() {
    const { session, level, levelIndex, levelDefs } = this;
    this.bus.emit("hud:update", {
      hole: `Hole ${levelIndex + 1}/${levelDefs.length} · ${level.name}`,
      par: level.par,
      strokes: session.strokes,
      total: session.runningTotal(levelIndex),
    });
  }
}
