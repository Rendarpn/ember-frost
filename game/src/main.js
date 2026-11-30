// EMBER & FROST — main loop: match flow, meter economy, hazards, hit-stop,
// KO slow motion, round transitions, demo autopilot, and rendering.
// Phases: title -> intro -> fight -> roundEnd -> (next round | result).
import { W, H, GROUND_Y, ROUND_TIME, ROUNDS_TO_WIN, TILE, tileAtX,
  METER_OWN, METER_NEUTRAL, METER_FOE, MAX_METER } from './config.js';
import { MOVES } from './moves.js';
import { Fighter } from './fighter.js';
import { Stage } from './stage.js';
import { Input } from './input.js';
import { drawStage, drawFighter, drawImpactFlash } from './render.js';
import { drawHUD, drawResult } from './hud.js';
import { Audio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const demoMode = params.get('demo') === '1';

export class Game {
  constructor() {
    this.input = new Input();
    this.audio = new Audio();
    this.stage = new Stage(7);
    this.ember = new Fighter('ember', 'EMBER', 430, 1);
    this.frost = new Fighter('frost', 'FROST', 850, -1);
    this.moves = MOVES;
    this.phase = 'title';
    this.round = 1;
    this.roundsWon = { ember: 0, frost: 0 };
    this.roundHistory = [];
    this.timeLeft = ROUND_TIME;
    this.banner = null;
    this.bannerT = 0;
    this.damageLog = [];
    this.floaters = [];
    this.shake = 0;
    this.hitstop = 0;          // frames of frozen action
    this.slowmo = 0;           // frames of 0.25x time
    this.phaseT = 0;
    this.winner = null;
    this.frozen = false;       // screenshot scenes freeze the simulation
    this.t = 0;
    this.comboTimer = { ember: 0, frost: 0 };
    this.demo = demoMode;
    this.demoRng = Math.random;
    this.frame = 0;
  }

  terrainOf(f) {
    return this.stage.tiles[tileAtX(f.x)];
  }
  meterRate(f) {
    const tile = this.terrainOf(f);
    if (f.id === 'ember') return tile === TILE.LAVA ? METER_OWN : tile === TILE.NEUTRAL ? METER_NEUTRAL : METER_FOE;
    return tile === TILE.ICE ? METER_OWN : tile === TILE.NEUTRAL ? METER_NEUTRAL : METER_FOE;
  }

  startMatch() {
    this.round = 1;
    this.roundsWon = { ember: 0, frost: 0 };
    this.roundHistory = [];
    this.stage.reset();
    this.ember.stats = { damageDealt: 0, maxCombo: 0, blocks: 0, specials: 0, burns: 0, freezes: 0, roundsWon: 0 };
    this.frost.stats = { damageDealt: 0, maxCombo: 0, blocks: 0, specials: 0, burns: 0, freezes: 0, roundsWon: 0 };
    this.damageLog = [];
    this.startRound();
  }

  startRound() {
    this.ember.resetRound(430, 1);
    this.frost.resetRound(850, -1);
    this.timeLeft = ROUND_TIME;
    this.phase = 'intro';
    this.phaseT = 0;
    this.banner = { text: 'ROUND ' + this.round, sub: 'EMBER  vs  FROST', color: '#ffffff', size: 72 };
    this.floaters = [];
  }

  endRound(winnerId, reason) {
    const loser = winnerId === 'ember' ? this.frost : this.ember;
    const winner = winnerId === 'ember' ? this.ember : this.frost;
    this.roundsWon[winnerId] += 1;
    winner.stats.roundsWon += 1;
    this.roundHistory.push(winnerId === 'ember' ? 'EMBER' : 'FROST');
    this.phase = 'roundEnd';
    this.phaseT = 0;
    this.banner = { text: reason === 'time' ? 'TIME UP' : 'K.O.!', sub: (winnerId === 'ember' ? 'EMBER' : 'FROST') + ' TAKES ROUND ' + this.round, color: winnerId === 'ember' ? '#ff8c1a' : '#7fe3ff', size: 84 };
    this.audio.ko();
    if (this.roundsWon[winnerId] >= ROUNDS_TO_WIN) {
      this.winner = winnerId;
      winner.state = 'win'; winner.stateFrame = 0;
    }
  }

  matchStats() {
    return { ember: { ...this.ember.stats }, frost: { ...this.frost.stats } };
  }

  logDamage(ev) {
    const name = ev.attacker.name;
    const status = ev.status ? ' +' + ev.status.toUpperCase() : '';
    const blocked = ev.blocked ? ' BLOCKED' : '';
    this.damageLog.push(`${name} ${ev.move.name} ${ev.damage} DMG${status}${blocked}`);
    if (this.damageLog.length > 6) this.damageLog.shift();
  }

  addFloater(x, y, text, size, color) {
    this.floaters.push({ x, y, text, size, color, life: 0.9, max: 0.9 });
  }

  // Convert terrain when a special is cast.
  castSpecial(f) {
    const move = MOVES[f.id].special;
    const center = tileAtX(f.x);
    const from = move.converts === 'ice' ? TILE.ICE : TILE.LAVA;
    const to = move.converts === 'ice' ? TILE.LAVA : TILE.ICE;
    const n = this.stage.convertAround(center, move.convertRadius, from, to);
    if (n > 0) this.addFloater(f.x, f.y - f.height - 30, n + ' TILES CONVERTED', 22, to === TILE.LAVA ? '#ffb347' : '#7fe3ff');
    this.stage.burst(f.x + f.facing * 90, f.y - 180, f.id === 'ember' ? 'fire' : 'ice', 30, 1.6);
  }

  resolveHit(attacker, foe) {
    const ev = attacker.tryHit(foe);
    if (!ev) return;
    this.logDamage(ev);
    this.hitstop = Math.round(ev.move.hitstop / 16.7);
    this.shake = ev.move.damage >= 16 ? 9 : 5;
    const hx = foe.x + foe.facing * -20;
    this.addFloater(hx, foe.y - foe.height - 10, String(ev.damage), ev.move.damage >= 16 ? 54 : 40, ev.move.element === 'FIRE' ? '#ffb347' : '#7fe3ff');
    if (ev.blocked) { this.audio.block(); return; }
    if (ev.move.element === 'FIRE') { this.audio.hit(ev.move.damage >= 16); this.stage.burst(foe.x, foe.y - 180, 'fire', 14, 1.2); }
    else { this.audio.slash(); this.stage.burst(foe.x, foe.y - 180, 'ice', 14, 1.2); }
    if (ev.move.special) this.audio.fire();
    this.comboTimer[attacker.id] = 120; // 2s to keep the combo alive
    if (foe.hp <= 0) {
      this.slowmo = 70;
      this.endRound(attacker.id, 'ko');
    }
  }

  // Simple autopilot for attract/demo play: approach, strike in range, block sometimes.
  autopilot(f, foe) {
    const held = { left: false, right: false, jump: false, block: false };
    const dist = Math.abs(foe.x - f.x);
    const r = Math.random();
    if (f.state === 'idle' || f.state === 'walk' || f.state === 'jump') {
      if (dist > 190) { held[facingDir(f, foe)] = true; }
      else if (dist > 150 && r < 0.08) held.jump = true;
      if (r < 0.02) held.block = true;
      const press = new Set();
      if (dist <= 200 && f.state !== 'jump') {
        if (f.meter >= 50 && r < 0.25) press.add('special');
        else if (dist <= 160 && r < 0.3) press.add('heavy');
        else if (r < 0.35) press.add('jab');
      } else if (!f.onGround && r < 0.3) press.add('jab');
      return { held, press };
    }
    return { held, press: new Set() };
  }

  update(dt) {
    this.frame += 1;
    this.t += dt;
    if (this.bannerT > 0) this.bannerT -= 1;
    if (this.shake > 0) this.shake *= 0.88;
    for (const fl of this.floaters) { fl.life -= dt; fl.y -= 42 * dt; }
    this.floaters = this.floaters.filter((fl) => fl.life > 0);

    if (this.hitstop > 0) { this.hitstop -= 1; return; }
    const scale = this.slowmo > 0 ? 0.25 : 1;
    if (this.slowmo > 0) this.slowmo -= 1;
    const sdt = dt * scale;

    // Title: any key starts; attract-mode fighters idle.
    if (this.phase === 'title') {
      if (this.input.anyKey || this.input.pressed1.has('confirm')) {
        this.audio.ensure();
        this.startMatch();
      }
      this.stage.update(sdt, [this.ember, this.frost]);
      return;
    }
    if (this.phase === 'result') {
      if (this.input.pressed1.has('confirm')) this.startMatch();
      this.stage.update(sdt, [this.ember, this.frost]);
      this.ember.update(sdt, { left: false, right: false, jump: false, block: false }, this.frost);
      this.frost.update(sdt, { left: false, right: false, jump: false, block: false }, this.ember);
      return;
    }

    this.phaseT += 1;
    if (this.phase === 'intro') {
      if (this.phaseT > 75) {
        this.phase = 'fight'; this.phaseT = 0;
        this.banner = { text: 'FIGHT!', color: '#ffd23e', size: 88 };
        this.bannerT = 45;
      }
      this.stage.update(sdt, [this.ember, this.frost]);
      return;
    }

    if (this.phase === 'roundEnd') {
      this.stage.update(sdt, [this.ember, this.frost]);
      this.ember.update(sdt, { left: false, right: false, jump: false, block: false }, this.frost);
      this.frost.update(sdt, { left: false, right: false, jump: false, block: false }, this.ember);
      if (this.phaseT > 130) {
        if (this.winner) { this.phase = 'result'; this.banner = null; }
        else { this.round += 1; this.startRound(); }
      }
      return;
    }

    // ---- fight phase ----
    this.timeLeft -= sdt;
    if (this.bannerT <= 0) this.banner = null;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      const w = this.ember.hp === this.frost.hp ? (Math.random() < 0.5 ? 'ember' : 'frost')
        : this.ember.hp > this.frost.hp ? 'ember' : 'frost';
      this.endRound(w, 'time');
      return;
    }

    // Inputs: human or autopilot.
    let h1 = this.input.p1, p1 = this.input.pressed1;
    let h2 = this.input.p2, p2 = this.input.pressed2;
    if (this.demo) {
      const a1 = this.autopilot(this.ember, this.frost);
      const a2 = this.autopilot(this.frost, this.ember);
      h1 = a1.held; p1 = a1.press; h2 = a2.held; p2 = a2.press;
    }
    for (const [f, held, press] of [[this.ember, h1, p1], [this.frost, h2, p2]]) {
      if (press.has('jab')) { const m = f.tryAttack('jab'); if (m === 'nometer') this.addFloater(f.x, f.y - f.height - 20, 'NO METER', 16, '#ffffff'); }
      if (press.has('heavy')) f.tryAttack('heavy');
      if (press.has('special')) {
        const m = f.tryAttack('special');
        if (m && m !== 'nometer') { this.castSpecial(f); this.audio.fire(); }
      }
    }
    this.ember.update(sdt, { ...h1, jump: h1.jump || p1.has('jump') }, this.frost);
    this.frost.update(sdt, { ...h2, jump: h2.jump || p2.has('jump') }, this.ember);

    // Combo timers: a combo dies if its owner stops landing hits.
    for (const f of [this.ember, this.frost]) {
      if (this.comboTimer[f.id] > 0) this.comboTimer[f.id] -= 1;
      else { f.combo = 0; f.comboDamage = 0; }
    }

    // Hit resolution (both directions, same frame).
    this.resolveHit(this.ember, this.frost);
    this.resolveHit(this.frost, this.ember);

    // Meter gain from terrain under each fighter.
    for (const f of [this.ember, this.frost]) {
      if (f.alive) f.meter = Math.min(MAX_METER, f.meter + this.meterRate(f) * sdt);
    }

    // Hazards + fissures.
    const events = this.stage.update(sdt, [this.ember, this.frost]);
    for (const ev of events) {
      if (ev.type === 'hazardStrike') {
        const hz = ev.hazard;
        if (hz.kind === 'eruption') this.stage.burst(hz.tiles[0] !== undefined ? 90 + hz.tiles[0] * 55 : 640, GROUND_Y - 40, 'fire', 24, 1.5);
        if (hz.kind === 'spike') this.stage.burst(90 + (hz.tiles[0] ?? 15) * 55, GROUND_Y - 60, 'ice', 20, 1.3);
        if (hz.kind === 'debris') this.stage.burst(hz.x, GROUND_Y - 20, 'rock', 18, 1.2);
        if (hz.kind === 'shock') this.stage.burst(hz.x, GROUND_Y - 30, 'fire', 16, 1.2);
      }
      if (ev.type === 'hazardHit') {
        this.damageLog.push(`${ev.hazard.name} ${ev.hazard.damage} DMG`);
        this.shake = 7;
        if (ev.fighter.hp <= 0) { this.slowmo = 70; this.endRound(ev.fighter.id === 'ember' ? 'frost' : 'ember', 'ko'); }
      }
    }
    // Surge wave contact.
    for (const f of [this.ember, this.frost]) {
      if (this.stage.surgeHit(f)) {
        f.hp = Math.max(0, f.hp - 6);
        f.state = f.hp <= 0 ? 'ko' : 'hurt'; f.stateFrame = 0;
        this.stage.hazard = null;
        this.addFloater(f.x, f.y - f.height - 10, '6', 44, '#ffd23e');
        if (f.hp <= 0) { this.slowmo = 70; this.endRound(f.id === 'ember' ? 'frost' : 'ember', 'ko'); }
      }
    }
  }

  render() {
    ctx.save();
    if (this.shake > 0.5) ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    drawStage(ctx, this, this.t);
    // Frost first so Ember (left) draws over on overlap — both stay visible.
    drawFighter(ctx, this.frost, this.t);
    drawFighter(ctx, this.ember, this.t);
    // Round-5 impact flash: after the fighters, before the HUD, so the
    // flash sits on the bodies but under the floaters/panels.
    drawImpactFlash(ctx, this);
    drawHUD(ctx, this);
    if (this.phase === 'result') drawResult(ctx, this);
    ctx.restore();
  }

  loop() {
    const dt = 1 / 60;
    if (!this.frozen) this.update(dt);
    this.render();
    this.input.endFrame();
    requestAnimationFrame(() => this.loop());
  }
}

function facingDir(f, foe) { return foe.x > f.x ? 'right' : 'left'; }

const game = new Game();
window.__game = game; // exposed for automated QA (read-only inspection)
if (shotName) {
  stageShot(shotName, game);
  // Title text for the cover: game title above the fight.
  if (shotName === 'cover') {
    const oldRender = game.render.bind(game);
    game.render = function renderWithTitle() {
      oldRender();
      ctx.save(); ctx.textAlign = 'center';
      ctx.shadowColor = '#ff5a1a'; ctx.shadowBlur = 24;
      ctx.fillStyle = '#ffffff'; ctx.font = '900 34px sans-serif';
      ctx.fillText('EMBER & FROST', W / 2, 34);
      ctx.restore();
    };
  }
}
game.loop();
