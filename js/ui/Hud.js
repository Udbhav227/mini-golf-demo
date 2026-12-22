/** Updates the scoreboard text when "hud:update" arrives. */
export class Hud {
  constructor(bus) {
    const $ = (id) => document.getElementById(id);
    this.el = { par: $("hud-par"), strokes: $("hud-strokes") };
    bus.on("hud:update", ({ par, strokes }) => {
      this.el.par.textContent = par;
      this.el.strokes.textContent = strokes;
    });
  }
}
