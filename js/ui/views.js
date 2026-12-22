/** Pure HTML templates. Buttons use data-action, handled in one place (main.js). */
export const menuView = () => `
  <h1>Mini Golf</h1>
  <button data-action="start">Start Game</button>`;

function describeStrokes(strokes, par) {
  const diff = strokes - par;
  if (strokes === 1) return "Hole in one!";
  if (diff <= -2) return "Eagle!";
  return diff === -1
    ? "Birdie!"
    : diff === 0
      ? "Par"
      : diff === 1
        ? "Bogey"
        : `+${diff}`;
}

export const resultView = ({ strokes, par }) => `
  <h2>${describeStrokes(strokes, par)}</h2><p>${strokes} stroke${strokes > 1 ? "s" : ""} (par ${par})</p>
  <button data-action="start">Play again</button>`;
