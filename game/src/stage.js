// EMBER & FROST — the stage: terrain grid, fissures, hazards, particles.
// Terrain is real state: 20 tiles, each LAVA / ICE / NEUTRAL. Specials and
// fissures convert tiles; conversion counts feed the match statistics and the
// terrain bar. Hazards run on one scheduler with a 2-second warning, a marked
// danger zone, real damage, and room to dodge.
import { TILE_COUNT, TILE_W, FLOOR_X0, TILE, FISSURE_PERIOD, FISSURE_WARN,
  HAZARD_PERIOD, GROUND_Y, tileCenterX, makeRng } from './config.js';

export const HAZARD_KINDS = [
  { key: 'eruption', name: 'LAVA ERUPTION', damage: 10, text: 'LAVA ERUPTION INCOMING' },
  { key: 'spike', name: 'ICE SPIKE', damage: 8, text: 'ICE SPIKE INCOMING' },
  { key: 'debris', name: 'FALLING DEBRIS', damage: 8, text: 'FALLING DEBRIS INCOMING' },
  { key: 'shock', name: 'THERMAL SHOCK', damage: 6, text: 'THERMAL SHOCK INCOMING' },
  { key: 'surge', name: 'ELEMENTAL SURGE', damage: 6, text: 'ELEMENTAL SURGE INCOMING' },
];

export class Stage {
  constructor(seed = 7) {
    this.rng = makeRng(seed);
    this.tiles = [];
    this.converted = 0;        // total tiles converted this match
    this.convertAnim = [];     // {tile, t, from, to} conversion flashes
    this.hazardTimer = HAZARD_PERIOD;
    this.hazardIndex = 0;
    this.hazard = null;        // {kind, warn, tiles[], x, dir, t}
    this.fissureTimer = FISSURE_PERIOD;
    this.fissureWarnTiles = [];
    this.hazardDodges = 0;
    this.particles = [];
    this.snow = [];
    this.embers = [];
    for (let i = 0; i < 70; i++) this.snow.push({ x: this.rng() * 1280, y: this.rng() * 800, s: 0.4 + this.rng() * 0.9, r: 1 + this.rng() * 2 });
    for (let i = 0; i < 46; i++) this.embers.push({ x: this.rng() * 1280, y: this.rng() * 800, s: 0.3 + this.rng() * 0.8, r: 1 + this.rng() * 2.2, ph: this.rng() * 6.28 });
    this.reset();
  }

  reset() {
    this.tiles = [];
    for (let i = 0; i < TILE_COUNT; i++) this.tiles.push(i < 8 ? TILE.LAVA : i < 12 ? TILE.NEUTRAL : TILE.ICE);
    this.converted = 0;
    this.convertAnim = [];
    this.hazardTimer = HAZARD_PERIOD;
    this.hazardIndex = 0;
    this.hazard = null;
    this.fissureTimer = FISSURE_PERIOD;
    this.fissureWarnTiles = [];
    this.particles = [];
  }

  tileCounts() {
    let lava = 0, ice = 0, neutral = 0;
    for (const t of this.tiles) { if (t === TILE.LAVA) lava++; else if (t === TILE.ICE) ice++; else neutral++; }
    return { lava, ice, neutral, lavaPct: Math.round(lava / TILE_COUNT * 100), icePct: Math.round(ice / TILE_COUNT * 100) };
  }

  // Convert tiles around tile `center` within `radius` from `fromType` to `toType`.
  convertAround(centerTile, radius, fromType, toType) {
    let n = 0;
    for (let i = Math.max(0, centerTile - radius); i <= Math.min(TILE_COUNT - 1, centerTile + radius); i++) {
      if (this.tiles[i] === fromType) {
        this.tiles[i] = toType; n += 1;
        this.convertAnim.push({ tile: i, t: 0, from: fromType, to: toType });
      }
    }
    this.converted += n;
    return n;
  }

  burst(x, y, kind, n, power = 1) {
    for (let i = 0; i < n; i++) {
      const a = this.rng() * Math.PI * 2;
      const sp = (1 + this.rng() * 4) * power;
      this.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.5,
        life: 0.5 + this.rng() * 0.7, max: 1.2, size: 2 + this.rng() * 4.5,
        kind, grav: kind === 'ice' ? 0.06 : kind === 'rock' ? 0.35 : 0.02,
      });
    }
  }

  // One hazard cycle: warn 2s, then strike, then cool down. Returns events.
  update(dt, fighters) {
    const events = [];
    // Ambient drift.
    for (const s of this.snow) { s.y += s.s * 0.7; s.x += Math.sin(s.y * 0.01) * 0.3; if (s.y > 800) { s.y = -4; s.x = this.rng() * 1280; } }
    for (const e of this.embers) { e.y -= e.s * 0.9; e.x += Math.sin(e.y * 0.02 + e.ph) * 0.5; if (e.y < -4) { e.y = 800; e.x = this.rng() * 1280; } }
    for (const p of this.particles) { p.life -= dt; p.x += p.vx; p.y += p.vy; p.vy += p.grav; p.vx *= 0.98; }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const c of this.convertAnim) c.t += dt;
    this.convertAnim = this.convertAnim.filter((c) => c.t < 0.9);

    // --- Lava fissure anchor: every 15s, warn 7s, then spread lava. ---
    this.fissureTimer -= dt;
    if (this.fissureTimer <= FISSURE_WARN && this.fissureWarnTiles.length === 0) {
      // Pick 2-3 neutral/ice tiles adjacent to the lava edge to convert.
      const edge = this.tiles.findIndex((t) => t !== TILE.LAVA);
      const start = edge === -1 ? 8 : edge;
      this.fissureWarnTiles = [start, start + 1].filter((i) => i < TILE_COUNT && this.tiles[i] !== TILE.LAVA);
      if (this.fissureWarnTiles.length === 0) this.fissureWarnTiles = [8, 9];
    }
    if (this.fissureTimer <= 0) {
      for (const i of this.fissureWarnTiles) {
        if (this.tiles[i] !== TILE.LAVA) {
          this.tiles[i] = TILE.LAVA; this.converted += 1;
          this.convertAnim.push({ tile: i, t: 0, from: TILE.ICE, to: TILE.LAVA });
        }
      }
      events.push({ type: 'fissure', tiles: this.fissureWarnTiles.slice() });
      this.fissureWarnTiles = [];
      this.fissureTimer = FISSURE_PERIOD;
    }

    // --- Hazard scheduler: rotate kinds every ~8s, warn 2s, then strike. ---
    this.hazardTimer -= dt;
    if (!this.hazard && this.hazardTimer <= 2 && this.hazardTimer > 0) {
      const kind = HAZARD_KINDS[this.hazardIndex % HAZARD_KINDS.length];
      this.hazardIndex += 1;
      const hz = { kind: kind.key, name: kind.name, text: kind.text, damage: kind.damage, warn: 2, t: 0, tiles: [], x: 640, dir: 1 };
      if (kind.key === 'eruption') {
        const lavaTiles = this.tiles.map((t, i) => (t === TILE.LAVA ? i : -1)).filter((i) => i >= 0);
        const a = lavaTiles[Math.floor(this.rng() * lavaTiles.length)] ?? 3;
        hz.tiles = [a, Math.min(TILE_COUNT - 1, a + 1)];
      } else if (kind.key === 'spike') {
        const iceTiles = this.tiles.map((t, i) => (t === TILE.ICE ? i : -1)).filter((i) => i >= 0);
        const a = iceTiles[Math.floor(this.rng() * iceTiles.length)] ?? 15;
        hz.tiles = [a, Math.max(0, a - 1)];
      } else if (kind.key === 'debris') {
        hz.x = 200 + this.rng() * 880;
      } else if (kind.key === 'shock') {
        // At the current ice/lava boundary.
        let b = 10;
        for (let i = 0; i < TILE_COUNT - 1; i++) {
          if (this.tiles[i] !== this.tiles[i + 1] && (this.tiles[i] === TILE.LAVA || this.tiles[i + 1] === TILE.LAVA)) { b = i; break; }
        }
        hz.x = tileCenterX(b);
      } else if (kind.key === 'surge') {
        hz.dir = this.hazardIndex % 2 === 0 ? 1 : -1;
        hz.x = hz.dir > 0 ? 60 : 1220;
      }
      this.hazard = hz;
      events.push({ type: 'hazardWarn', hazard: hz });
    }
    if (this.hazard) {
      this.hazard.t += dt;
      this.hazard.warn -= dt;
      if (this.hazard.kind === 'surge' && this.hazard.warn <= 0) {
        this.hazard.x += this.hazard.dir * 620 * dt;
        if (this.hazard.x < 40 || this.hazard.x > 1240) { this.hazard = null; this.hazardTimer = HAZARD_PERIOD; }
      }
      if (this.hazard && this.hazard.warn <= 0 && this.hazard.kind !== 'surge') {
        const hz = this.hazard;
        this.hazard = null;
        this.hazardTimer = HAZARD_PERIOD;
        // Resolve the strike against both fighters.
        let dodged = 0;
        for (const f of fighters) {
          if (f.state === 'ko') continue;
          let hit = false;
          if (hz.kind === 'eruption' || hz.kind === 'spike') {
            const cx = f.x;
            hit = hz.tiles.some((i) => Math.abs(cx - tileCenterX(i)) < TILE_W * 0.75);
            if (hit && hz.kind === 'eruption') f.vy = -7;
            if (hit && hz.kind === 'spike') f.stun = 30;
          } else if (hz.kind === 'debris') {
            hit = Math.abs(f.x - hz.x) < 55 && f.onGround;
          } else if (hz.kind === 'shock') {
            hit = Math.abs(f.x - hz.x) < 90;
          }
          if (hit) {
            f.hp = Math.max(0, f.hp - hz.damage);
            f.state = f.hp <= 0 ? 'ko' : 'hurt'; f.stateFrame = 0;
            events.push({ type: 'hazardHit', fighter: f, hazard: hz });
          } else dodged += 1;
        }
        if (dodged === 2) this.hazardDodges += 1;
        events.push({ type: 'hazardStrike', hazard: hz });
      }
    }
    return events;
  }

  // Surge wave can hit a fighter standing in its path (checked per frame).
  surgeHit(f) {
    if (!this.hazard || this.hazard.kind !== 'surge' || this.hazard.warn > 0) return false;
    return Math.abs(f.x - this.hazard.x) < 46 && f.onGround && !f.blocking;
  }

  get fissureCountdown() { return Math.max(0, Math.ceil(this.fissureTimer)); }
  get hazardCountdown() { return this.hazard ? Math.max(0, Math.ceil(this.hazard.warn)) : Math.max(0, Math.ceil(this.hazardTimer - 2)); }
}
