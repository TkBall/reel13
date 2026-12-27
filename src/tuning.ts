// Every number that decides how the game FEELS lives here. Agreed in the grey-box room: do not change without replaying it.
export const tuning = {
  runSpeed: 5.5,       // tiles per second
  jumpHeight: 1.55,   // tiles
  gravity: 29,        // higher = snappier, heavier jumps
  hoverTime: 1,       // seconds of rocket pack
  fireRate: 6,        // shots per second
  aimHelp: 12,        // degrees either side of your aim that snap to an enemy
  robotDelay: 2.8,     // seconds between robot shots
};
export type Tuning = typeof tuning;
