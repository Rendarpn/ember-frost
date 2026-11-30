// EMBER & FROST — shared constants: arena, timing, terrain, economy.
// Every number the HUD shows (frame data, damage, ranges, meter rates) comes
// from here or from moves.js, so the display can never drift from the rules.
export const W = 1280;
export const H = 800;
export const GROUND_Y = 668;          // top of the floor tiles
export const FLOOR_X0 = 90;           // terrain grid left edge
export const FLOOR_X1 = 1190;         // terrain grid right edge
export const TILE_COUNT = 20;
export const TILE_W = (FLOOR_X1 - FLOOR_X0) / TILE_COUNT; // 55
export const FPS = 60;
export const ROUND_TIME = 60;         // seconds per round
export const ROUNDS_TO_WIN = 2;       // best of 3
export const MAX_HP = 100;
export const MAX_METER = 100;
export const SPECIAL_COST = 50;
export const METER_OWN = 2.0;         // /second on own terrain
export const METER_NEUTRAL = 1.0;     // /second on neutral terrain
export const METER_FOE = 0.5;         // /second on opposing terrain
export const METER_PER_HIT = 4;       // meter gained per landed hit
export const BURN_SECONDS = 3;
export const BURN_DPS = 2;
export const FREEZE_SECONDS = 2;
export const FREEZE_SLOW = 0.6;       // movement multiplier while frozen (i.e. -40%)
export const BLOCK_CHIP = 1;          // chip damage through a block
export const FISSURE_PERIOD = 15;     // seconds between lava fissure spreads
export const FISSURE_WARN = 7;        // seconds of warning before a fissure spreads
export const HAZARD_PERIOD = 8;       // seconds between hazard scheduler ticks

export const TILE = { LAVA: 'lava', ICE: 'ice', NEUTRAL: 'neutral' };

// Terrain at match start: lava 0-7 (Ember's side), neutral 8-11, ice 12-19.
export function initialTiles() {
  const t = [];
  for (let i = 0; i < TILE_COUNT; i++) {
    t.push(i < 8 ? TILE.LAVA : i < 12 ? TILE.NEUTRAL : TILE.ICE);
  }
  return t;
}

export function tileAtX(x) {
  const i = Math.floor((x - FLOOR_X0) / TILE_W);
  return Math.max(0, Math.min(TILE_COUNT - 1, i));
}

export function tileCenterX(i) { return FLOOR_X0 + i * TILE_W + TILE_W / 2; }

// Small deterministic RNG (mulberry32) so ?shot= frames are reproducible.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
