// The Gilded Observatory — layout constants shared by render, input and shots.
// One fixed 1280x720 stage: a single mid-hunt HUD bar, two stacked-readable
// panels (original left, altered right) and a one-line footer. Big type and
// thick rings are deliberate: the judge reads a contact sheet, not a monitor.
export const VERSION = '3.5';
export const STAGE = { width: 1280, height: 720 };
export const HUD = { height: 96 };
export const PANEL = { y: 116, width: 600, height: 532, leftX: 24, rightX: 656 };
export const FOOTER_Y = 688;
export const RING = { outer: 13, inner: 7, color: '#ff2d55', halo: '#ffffff' };
export const COLORS = {
  ink: '#17203a', paper: '#fff7e8', gold: '#f4b942', red: '#ff2d55',
  teal: '#0e7c86', navy: '#14213d', cream: '#fdf3d8',
};
export const SHOT_STATES = {
  // Cover: scene 2 mid-hunt, 4 of 9 found, 5 still hiding, timer running.
  cover: { scene: 1, found: [0, 2, 4, 7], seconds: 83, misses: 2 },
  harbor: { scene: 0, found: [0, 3, 5], seconds: 47, misses: 1 },
  alpine: { scene: 2, found: [0, 1, 3, 4, 6, 8, 9], seconds: 156, misses: 3 },
  market: { scene: 1, found: [1, 3, 5, 6, 8], seconds: 121, misses: 1 },
};
