// All tunable numbers live here.
export const WORLD = { width: 800, height: 500 };
export const RENDER_SCALE = 2;
export const BALL = {
  radius: 7,
  maxSpeed: 760,
  dragMax: 140,
  stopSpeed: 10,
  wallBounce: 0.8,
  minPower: 0.05,
};
export const PHYSICS = {
  step: 1 / 240,
  friction: 1.2,
  sandFriction: 6,
  bumperBounce: 1.2,
  holeRadius: 12,
  captureSpeed: 380,
};
export const BORDER_WALLS = [
  [40, 40, 720, 20],
  [40, 440, 720, 20],
  [40, 40, 20, 420],
  [740, 40, 20, 420],
];
