import { BORDER_WALLS } from "../config.js";
import { rectSegments, pointInRect } from "../core/math.js";
import { createMover } from "./movers.js";

/** Runtime model of one hole, built from plain data. */
export class Level {
  constructor(def) {
    this.name = def.name;
    this.par = def.par;
    this.start = def.start;
    this.hole = def.hole;
    this.walls = [...BORDER_WALLS, ...def.walls];
    this.sand = def.sand;
    this.water = def.water;
    this.bumpers = def.bumpers.map(([x, y, r]) => ({ x, y, r }));
    this.movers = def.movers.map(createMover);
    this.staticSegments = this.walls.flatMap(rectSegments);
  }
  segmentsAt(t) {
    return [...this.staticSegments, ...this.movers.map((m) => m.segmentAt(t))];
  }
  inSand(x, y) {
    return this.sand.some((r) => pointInRect(r, x, y));
  }
  inWater(x, y) {
    return this.water.some((r) => pointInRect(r, x, y));
  }
}
