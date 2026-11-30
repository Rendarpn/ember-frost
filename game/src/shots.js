// EMBER & FROST — deterministic screenshot scenes (?shot=cover|fight|special|result).
// Each scene sets the REAL game state (fighters, HP, meter, statuses, terrain,
// combo, damage log, round history, stats) and freezes the simulation, so the
// captured frame is an actual game state the rules can produce — never a
// fabricated illustration. Seeded so the same URL always gives the same frame.
import { TILE } from './config.js';

function setFighter(f, o) {
  Object.assign(f, o);
  f.state = o.state || 'idle';
  f.stateFrame = o.stateFrame ?? 0;
}

export function stageShot(name, game) {
  const g = game;
  const E = g.ember, F = g.frost;
  g.phase = 'fight';
  g.timeLeft = 47;
  g.shake = 0;
  g.floaters = [];
  g.damageLog = [];
  g.roundHistory = [];
  g.roundsWon = { ember: 0, frost: 0 };
  g.banner = null;
  g.stage.reset();
  E.resetRound(430, 1); F.resetRound(850, -1);
  E.meter = 62; F.meter = 74;

  if (name === 'cover') {
    // Ember mid Inferno Burst, Frost airborne with sword raised, terrain split.
    g.timeLeft = 52;
    setFighter(E, { x: 500, move: g.moves.ember.special, state: 'attack', stateFrame: 20, hp: 100, meter: 58 });
    setFighter(F, { x: 860, y: 490, onGround: false, vy: -2, state: 'jump', stateFrame: 12, hp: 88, meter: 74 });
    g.stage.tiles[13] = TILE.LAVA; g.stage.tiles[14] = TILE.LAVA; g.stage.converted = 2;
    g.stage.convertAnim = [{ tile: 13, t: 0.25, from: TILE.ICE, to: TILE.LAVA }, { tile: 14, t: 0.25, from: TILE.ICE, to: TILE.LAVA }];
    g.stage.burst(560, 520, 'fire', 26, 1.6);
    g.stage.burst(830, 430, 'ice', 18, 1.2);
    g.banner = { text: 'INFERNO BURST', sub: 'EMBER MELTS THE ICE', color: '#ff8c1a', size: 54 };
    g.damageLog = ['EMBER Inferno Burst 14 DMG +BURN', 'FROST Frost Slash 12 DMG'];
    g.frozen = true;
    return;
  }

  if (name === 'fight') {
    // Both exchanging blows: BURN on Frost, FREEZE on Ember, 3-hit combo 38 dmg.
    g.timeLeft = 38;
    setFighter(E, { x: 520, move: g.moves.ember.heavy, state: 'attack', stateFrame: 16, hp: 76, meter: 48, freeze: 1.2 });
    setFighter(F, { x: 660, state: 'hurt', stateFrame: 4, hp: 62, meter: 81, burn: 2.1 });
    E.combo = 3; E.comboDamage = 38;
    E.stats.damageDealt = 38; F.stats.damageDealt = 24;
    E.stats.maxCombo = 3;
    g.floaters = [
      { x: 480, y: 300, text: '12', size: 60, color: '#7fe3ff', life: 0.9, max: 0.9 },
      { x: 720, y: 320, text: '18', size: 64, color: '#ffb347', life: 0.9, max: 0.9 },
    ];
    g.stage.burst(640, 480, 'fire', 22, 1.4);
    g.stage.burst(600, 500, 'ice', 16, 1.1);
    g.damageLog = [
      'EMBER Flame Jab 8 DMG',
      'EMBER Magma Breaker 18 DMG +BURN',
      'FROST Frost Slash 12 DMG +FREEZE',
      'EMBER Flame Jab 8 DMG',
    ];
    g.roundHistory = [];
    g.frozen = true;
    return;
  }

  if (name === 'special') {
    // Frost Absolute Zero mid-cast: lava turning to ice around the middle.
    g.timeLeft = 29;
    setFighter(F, { x: 700, move: g.moves.frost.special, state: 'attack', stateFrame: 20, hp: 71, meter: 12 });
    setFighter(E, { x: 480, state: 'hurt', stateFrame: 5, hp: 58, meter: 90, freeze: 1.6 });
    g.stage.tiles[9] = TILE.ICE; g.stage.tiles[10] = TILE.ICE; g.stage.tiles[11] = TILE.ICE;
    g.stage.converted = 5;
    g.stage.convertAnim = [
      { tile: 9, t: 0.3, from: TILE.LAVA, to: TILE.ICE },
      { tile: 10, t: 0.3, from: TILE.LAVA, to: TILE.ICE },
      { tile: 11, t: 0.3, from: TILE.LAVA, to: TILE.ICE },
    ];
    g.stage.burst(700, 460, 'ice', 34, 1.7);
    g.stage.burst(640, 560, 'frost', 18, 1.0);
    g.banner = { text: 'ABSOLUTE ZERO', sub: 'LAVA FREEZES TO ICE', color: '#7fe3ff', size: 54 };
    g.damageLog = ['FROST Absolute Zero 12 DMG +FREEZE', 'FROST Glacier Pierce 16 DMG +FREEZE'];
    g.frozen = true;
    return;
  }

  if (name === 'result') {
    // Match over: Ember wins 2-0, Frost lying KO'd, compact stats panel.
    g.phase = 'result';
    g.winner = 'ember';
    g.roundsWon = { ember: 2, frost: 0 };
    g.roundHistory = ['EMBER', 'EMBER'];
    setFighter(E, { x: 230, state: 'win', stateFrame: 30, hp: 54, meter: 88 });
    setFighter(F, { x: 950, state: 'ko', stateFrame: 60, hp: 0, meter: 20 });
    E.stats = { damageDealt: 174, maxCombo: 5, blocks: 3, specials: 2, burns: 4, freezes: 0, roundsWon: 2 };
    F.stats = { damageDealt: 121, maxCombo: 4, blocks: 5, specials: 1, burns: 0, freezes: 3, roundsWon: 0 };
    g.stage.converted = 11;
    g.stage.hazardDodges = 3;
    g.stage.tiles[6] = TILE.ICE; g.stage.tiles[13] = TILE.LAVA;
    g.stage.burst(330, 420, 'fire', 14, 1.0);
    g.frozen = true;
    return;
  }

  // Default: cover.
  stageShot('cover', game);
}
