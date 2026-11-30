// EMBER & FROST — the Fighter: state machine, movement, attacks, statuses.
// States: idle, walk, jump, attack, block, hurt, stun, ko, win.
// Attack timing is driven by the move table in moves.js (startup/active/recovery
// frames at 60fps); the hit is resolved by physics.js during active frames.
import { GROUND_Y, MAX_HP, MAX_METER, SPECIAL_COST, BURN_SECONDS, BURN_DPS,
  FREEZE_SECONDS, FREEZE_SLOW, BLOCK_CHIP, METER_PER_HIT } from './config.js';
import { MOVES } from './moves.js';
import { attackHitbox, hurtbox, rectsOverlap, clampToArena } from './physics.js';

const WALK_SPEED = 3.4;
const JUMP_VY = -13.5;
const GRAVITY = 0.72;

export class Fighter {
  constructor(id, name, x, facing) {
    this.id = id;           // 'ember' | 'frost'
    this.name = name;       // 'EMBER' | 'FROST'
    this.x = x; this.y = GROUND_Y;
    this.vx = 0; this.vy = 0;
    this.facing = facing;   // 1 = right, -1 = left
    this.height = id === 'ember' ? 335 : 300;
    this.halfW = id === 'ember' ? 52 : 46;
    this.hp = MAX_HP;
    this.meter = 0;
    this.state = 'idle';
    this.stateFrame = 0;
    this.move = null;       // current move def
    this.hasHit = false;    // this swing already connected
    this.airAttack = false;
    this.burn = 0;          // seconds remaining
    this.freeze = 0;        // seconds remaining
    this.stun = 0;          // frames remaining
    this.blocking = false;
    this.onGround = true;
    this.combo = 0;         // current combo count (as attacker)
    this.comboDamage = 0;
    this.walkPhase = 0;
    this.hurtFlash = 0;
    this.burnTick = 0;
    // per-match stats, accumulated by main.js through record()
    this.stats = {
      damageDealt: 0, maxCombo: 0, blocks: 0, specials: 0,
      burns: 0, freezes: 0, roundsWon: 0,
    };
  }

  get speedMul() { return this.freeze > 0 ? FREEZE_SLOW : 1; }
  get alive() { return this.hp > 0; }

  resetRound(x, facing) {
    this.x = x; this.y = GROUND_Y; this.vx = 0; this.vy = 0;
    this.facing = facing;
    this.hp = MAX_HP;
    this.state = 'idle'; this.stateFrame = 0;
    this.move = null; this.hasHit = false; this.airAttack = false;
    this.burn = 0; this.freeze = 0; this.stun = 0; this.blocking = false;
    this.onGround = true; this.combo = 0; this.comboDamage = 0; this.hurtFlash = 0;
  }

  tryAttack(kind) {
    if (this.state === 'ko' || this.state === 'win' || this.state === 'stun') return null;
    if (this.state === 'attack' || this.state === 'hurt') return null;
    const move = MOVES[this.id][kind];
    if (!move) return null;
    if (move.special && this.meter < SPECIAL_COST) return 'nometer';
    if (!this.onGround && kind !== 'jab') return null; // only jab works in the air
    if (move.special) { this.meter -= SPECIAL_COST; this.stats.specials += 1; }
    this.move = move;
    this.state = 'attack';
    this.stateFrame = 0;
    this.hasHit = false;
    this.airAttack = !this.onGround;
    return move;
  }

  // Apply a landed hit. Returns the event object the log/HUD consume.
  takeHit(move, attacker, blocked) {
    const dmg = blocked ? BLOCK_CHIP : move.damage;
    this.hp = Math.max(0, this.hp - dmg);
    attacker.stats.damageDealt += dmg;
    attacker.meter = Math.min(MAX_METER, attacker.meter + METER_PER_HIT);
    if (blocked) {
      this.stats.blocks += 1;
      this.state = 'block'; this.stateFrame = 0;
      this.vx = attacker.facing * 1.2;
    } else {
      this.state = 'hurt'; this.stateFrame = 0;
      this.hurtFlash = 6;
      this.vx = attacker.facing * move.knockback;
      if (this.y < GROUND_Y) this.vy = -3;
      if (move.status === 'burn') { this.burn = BURN_SECONDS; attacker.stats.burns += 1; }
      if (move.status === 'freeze') { this.freeze = FREEZE_SECONDS; attacker.stats.freezes += 1; }
      // COMBO RULE (documented): a combo belongs ONLY to its attacker and
      // counts ONLY damage that attacker dealt. It resets when (a) the owner
      // takes an unblocked hit (their chain is broken), or (b) 2 seconds
      // pass without the owner landing a hit (comboTimer in main.js).
      // Blocked hits neither build the attacker's combo nor break the
      // victim's — a block is a successful defence, not a combo break.
      this.combo = 0; this.comboDamage = 0;
      attacker.combo += 1;
      attacker.comboDamage += dmg;
      attacker.stats.maxCombo = Math.max(attacker.stats.maxCombo, attacker.combo);
    }
    if (this.hp <= 0) { this.state = 'ko'; this.stateFrame = 0; this.vx = attacker.facing * 4; }
    return { move, attacker, victim: this, damage: dmg, blocked,
      status: blocked ? null : move.status };
  }

  update(dt, held, foe) {
    this.stateFrame += 1;
    if (this.hurtFlash > 0) this.hurtFlash -= 1;
    // Status ticks (per second).
    if (this.burn > 0) {
      this.burn -= dt;
      this.burnTick += dt;
      if (this.burnTick >= 0.5) { // 2 dmg per second, applied in 1-dmg ticks
        this.burnTick = 0;
        this.hp = Math.max(0, this.hp - 1);
        if (this.hp <= 0 && this.state !== 'ko') { this.state = 'ko'; this.stateFrame = 0; }
      }
    }
    if (this.freeze > 0) this.freeze -= dt;
    if (this.stun > 0) { this.stun -= 1; if (this.stun <= 0 && this.state === 'stun') this.state = 'idle'; }

    // Facing: always toward the opponent while grounded and free.
    if (this.onGround && (this.state === 'idle' || this.state === 'walk' || this.state === 'block')) {
      this.facing = foe.x >= this.x ? 1 : -1;
    }
    this.blocking = false;

    switch (this.state) {
      case 'idle':
      case 'walk': {
        let dir = 0;
        if (held.left) dir -= 1;
        if (held.right) dir += 1;
        if (held.block && this.onGround) {
          this.state = 'block'; this.stateFrame = 0; this.blocking = true; this.vx = 0;
        } else if (dir !== 0) {
          this.state = 'walk'; this.walkPhase += 0.22;
          this.x += dir * WALK_SPEED * this.speedMul;
        } else {
          this.state = 'idle';
        }
        if (held.jump && this.onGround) {
          this.vy = JUMP_VY; this.onGround = false; this.state = 'jump'; this.stateFrame = 0;
        }
        break;
      }
      case 'jump': {
        let dir = 0;
        if (held.left) dir -= 1;
        if (held.right) dir += 1;
        this.x += dir * WALK_SPEED * 0.9 * this.speedMul;
        break;
      }
      case 'block': {
        this.blocking = true;
        if (!held.block) { this.state = 'idle'; this.stateFrame = 0; }
        break;
      }
      case 'attack': {
        const m = this.move;
        const total = m.startup + m.active + m.recovery;
        // Small forward lunge during startup of heavy/special.
        if (this.stateFrame <= m.startup && (m.key === 'heavy' || m.key === 'special')) {
          this.x += this.facing * 0.9;
        }
        if (this.stateFrame >= total) {
          this.state = this.onGround ? 'idle' : 'jump';
          this.stateFrame = 0; this.move = null;
        }
        break;
      }
      case 'hurt': {
        if (this.stateFrame >= 12) { this.state = this.onGround ? 'idle' : 'jump'; this.stateFrame = 0; }
        break;
      }
      case 'stun': break;
      case 'ko': break;
      case 'win': break;
    }

    // Vertical physics.
    if (!this.onGround) {
      this.vy += GRAVITY;
      this.y += this.vy;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y; this.vy = 0; this.onGround = true;
        if (this.state === 'jump') { this.state = 'idle'; this.stateFrame = 0; }
        if (this.state === 'attack' && this.airAttack) { this.state = 'idle'; this.stateFrame = 0; this.move = null; }
      }
    }
    // Knockback decay.
    if (this.state === 'hurt' || this.state === 'ko' || this.state === 'block') {
      this.x += this.vx; this.vx *= 0.82;
      if (Math.abs(this.vx) < 0.15) this.vx = 0;
    }
    this.x = clampToArena(this.x, this.halfW);
    // Fighters cannot pass through each other.
    const gap = (this.halfW + foe.halfW) * 0.8;
    if (this.onGround && foe.onGround && Math.abs(this.x - foe.x) < gap && Math.abs(this.y - foe.y) < 40) {
      this.x += (this.x < foe.x ? -1 : 1) * (gap - Math.abs(this.x - foe.x)) / 2;
      this.x = clampToArena(this.x, this.halfW);
    }
  }

  // Active-frame hit test. Call once per frame from main.js.
  activeHitbox() {
    if (this.state !== 'attack' || !this.move) return null;
    const f = this.stateFrame;
    if (f < this.move.startup || f >= this.move.startup + this.move.active) return null;
    return attackHitbox(this, this.move);
  }

  tryHit(foe) {
    if (this.hasHit || this.state !== 'attack' || !this.move) return null;
    const box = this.activeHitbox();
    if (!box) return null;
    if (!rectsOverlap(box, hurtbox(foe))) return null;
    this.hasHit = true;
    const blocked = foe.blocking && foe.facing === -this.facing && foe.onGround;
    return foe.takeHit(this.move, this, blocked);
  }

  // Attack pose progress 0..1 across the whole move, for the renderer.
  attackProgress() {
    if (this.state !== 'attack' || !this.move) return 0;
    const m = this.move;
    return Math.min(1, this.stateFrame / (m.startup + m.active + m.recovery));
  }
  attackPhase() {
    if (this.state !== 'attack' || !this.move) return 'none';
    const f = this.stateFrame, m = this.move;
    if (f < m.startup) return 'startup';
    if (f < m.startup + m.active) return 'active';
    return 'recovery';
  }
}
