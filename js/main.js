import { EventBus } from "./core/EventBus.js";
import { Loop } from "./core/Loop.js";
import { LEVEL_DEFS } from "./levels.js";
import { Game } from "./game/Game.js";
import { Physics } from "./systems/Physics.js";
import { AimController } from "./systems/AimController.js";
import { Renderer } from "./render/Renderer.js";
import { Overlay } from "./ui/Overlay.js";
import { Hud } from "./ui/Hud.js";

// Composition root: the only place where concrete classes are created and connected.
const bus = new EventBus();
const canvas = document.getElementById("game");

new Hud(bus);
const game = new Game({
  bus,
  levelDefs: LEVEL_DEFS,
  physics: new Physics(),
  aim: new AimController(canvas, bus),
  overlay: new Overlay(
    document.getElementById("overlay"),
    document.getElementById("card"),
  ),
});
const renderer = new Renderer(canvas);

// Any element with data-action="x" becomes a "ui:x" event.
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-action]");
  if (el) bus.emit(`ui:${el.dataset.action}`);
});

new Loop(
  (dt) => game.update(dt),
  () => renderer.draw(game.frame),
).start();
