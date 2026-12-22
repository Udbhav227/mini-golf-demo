import { PHYSICS } from "../config.js";
import { StateMachine } from "../core/StateMachine.js";
import { menuView, resultView } from "../ui/views.js";
import { Ball } from "./Ball.js";

/**
 * Orchestrator. Collaborators are injected through the constructor.
 * States: menu -> aim -> roll -> complete (then play again).
 */
export class Game {
  strokes = 0;

  constructor({ bus, level, physics, aim, overlay }) {
    Object.assign(this, { bus, level, physics, aim, overlay });
    this.ball = new Ball();
    this.sm = new StateMachine(this.#createStates());
    this.#bindEvents();
    this.#reset();
    this.sm.go("menu");
  }

  update(dt) {
    this.sm.update(dt);
  }

  /** Read-only snapshot for the renderer. */
  get frame() {
    return { level: this.level, ball: this.ball, aim: this.aim.current };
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
      complete: {
        enter: () =>
          this.overlay.show(
            resultView({ strokes: this.strokes, par: this.level.par }),
          ),
      },
    };
  }

  #lockAim() {
    this.aim.enabled = false;
    this.aim.cancel();
  }

  #bindEvents() {
    this.bus.on("ui:start", () => {
      this.#reset();
      this.sm.go("aim");
    });
    this.bus.on("aim:shoot", (shot) => this.#onShoot(shot));
  }

  #reset() {
    this.strokes = 0;
    this.ball.reset(...this.level.start);
    this.#syncHud();
  }

  #onShoot({ dx, dy, power }) {
    if (!this.sm.is("aim")) return;
    this.ball.launch(dx, dy, power);
    this.strokes += 1;
    this.#syncHud();
    this.sm.go("roll");
  }

  /** Runs as many fixed 1/240 s physics steps as fit in this frame. */
  #rollPhysics(dt) {
    const steps = Math.max(1, Math.round(dt / PHYSICS.step));
    for (let i = 0; i < steps && this.sm.is("roll"); i++) {
      const outcome = this.physics.step(this.ball, this.level);
      if (outcome === "sunk") this.sm.go("complete");
      else if (outcome === "stopped") {
        this.ball.stop();
        this.sm.go("aim");
      }
    }
  }

  #syncHud() {
    this.bus.emit("hud:update", { par: this.level.par, strokes: this.strokes });
  }
}
