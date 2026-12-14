/** Updates the scoreboard text when "hud:update" arrives. */
export class Hud {
  constructor(bus) {
    const $ = (id) => document.getElementById(id);
    this.el = { hole: $("hud-hole"), par: $("hud-par"), strokes: $("hud-strokes"), total: $("hud-total") };
    bus.on("hud:update", ({ hole, par, strokes, total }) => {
      this.el.hole.textContent = hole; this.el.par.textContent = par;
      this.el.strokes.textContent = strokes; this.el.total.textContent = total;
    });
  }
}
