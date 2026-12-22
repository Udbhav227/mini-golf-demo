import { BORDER_WALLS } from "./config.js";
import { rectSegments } from "./core/math.js";

// The course, described as plain data. Walls are [x, y, width, height].
const walls = [...BORDER_WALLS, [300, 60, 24, 250], [500, 190, 24, 250]];

export const LEVEL = {
  par: 3,
  start: [110, 250],
  hole: [680, 250],
  walls,
  segments: walls.flatMap(rectSegments),
};
