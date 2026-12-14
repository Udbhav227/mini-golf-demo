/** Pure HTML templates. Buttons use data-action, handled in one place (main.js). */
export const menuView = () => `
  <h1>Fairway Mini Golf</h1>
  <button data-action="start">Start Game</button>`;

export const holeCompleteView = ({ label, strokes, par }) => `
  <h2>${label}</h2><p>${strokes} stroke${strokes > 1 ? "s" : ""} (par ${par})</p>
  <button data-action="next">Next hole</button>`;

export function scorecardView({ defs, scores, total }) {
  const par = defs.reduce((sum, d) => sum + d.par, 0), diff = total - par;
  const rows = defs.map((d, i) => `<tr><td>${i + 1}. ${d.name}</td><td>${d.par}</td><td><b>${scores[i]}</b></td></tr>`).join("");
  return `<h2>Round complete!</h2>
    <table><tr><th align="left">Hole</th><th>Par</th><th>Score</th></tr>${rows}
    <tr><td><b>Total</b></td><td>${par}</td><td><b>${total}</b> (${diff > 0 ? "+" : ""}${diff})</td></tr></table>
    <button data-action="start">Play again</button>`;
}
