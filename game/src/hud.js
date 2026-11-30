// EMBER & FROST — HUD: health, timer, meters, terrain bar, status icons,
// combo announcements, compact side panels (move list + frame data, damage
// log, last inputs, round history), banners, and the match-result panel.
// Panels stay compact and at the screen edges so the fighters stay the focus.
import { W, GROUND_Y, MAX_HP, MAX_METER, SPECIAL_COST, TILE_COUNT } from './config.js';
import { moveListFor } from './moves.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(8,10,22,0.72)';
  rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1; ctx.stroke();
}
function bar(ctx, x, y, w, h, frac, color, bg) {
  ctx.fillStyle = bg; rr(ctx, x, y, w, h, h / 2); ctx.fill();
  if (frac > 0) {
    const fw = Math.max(h, w * frac);
    const g = ctx.createLinearGradient(x, y, x + fw, y);
    g.addColorStop(0, color); g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g; rr(ctx, x, y, fw, h, h / 2); ctx.fill();
  }
}

export function drawHUD(ctx, game) {
  const g = game;
  const ember = g.ember, frost = g.frost;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';

  // ---- Top: health bars, names, timer, round pips. ----
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 6;
  ctx.font = '900 22px sans-serif';
  ctx.fillStyle = '#ffb347'; ctx.textAlign = 'left';
  ctx.fillText('EMBER', 40, 42);
  ctx.fillStyle = '#7fe3ff'; ctx.textAlign = 'right';
  ctx.fillText('FROST', W - 40, 42);
  ctx.restore();

  // Ember HP (drains right-to-left toward centre).
  bar(ctx, 40, 52, 470, 22, ember.hp / MAX_HP, '#ff5a1a', 'rgba(60,10,0,0.85)');
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillRect(40 + 470 * (ember.hp / MAX_HP) - 2, 52, 3, 22);
  // Frost HP (drains left-to-right toward centre). No fill at 0 HP — the
  // old code drew a 22px white blob at the bar's end when the bar was empty.
  const fw = 470 * (frost.hp / MAX_HP);
  ctx.fillStyle = 'rgba(0,40,60,0.85)'; rr(ctx, W - 510, 52, 470, 22, 11); ctx.fill();
  if (fw > 0) {
    const fg = ctx.createLinearGradient(W - 510, 52, W - 40, 52);
    fg.addColorStop(0, '#7fe3ff'); fg.addColorStop(1, '#ffffff');
    ctx.fillStyle = fg; rr(ctx, W - 510 + (470 - fw), 52, Math.max(22, fw), 22, 11); ctx.fill();
  }

  // Timer + round pips in the centre. Hidden in the result phase: the
  // match is over, the clock is dead, and the result panel shows the score.
  if (game.phase !== 'result') {
  ctx.save();
  ctx.fillStyle = '#0d1020'; rr(ctx, W / 2 - 46, 44, 92, 44, 8); ctx.fill();
  ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffd23e'; ctx.font = '900 30px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(g.timeLeft))), W / 2, 76);
  ctx.font = 'bold 11px sans-serif'; ctx.fillStyle = '#ffffff';
  ctx.fillText('ROUND ' + g.round, W / 2, 102);
  // Round pips.
  for (let i = 0; i < 2; i++) {
    ctx.beginPath(); ctx.arc(W / 2 - 58 - i * 18, 66, 7, 0, 7);
    ctx.fillStyle = g.roundsWon.ember > i ? '#ff5a1a' : 'rgba(255,255,255,0.25)'; ctx.fill();
    ctx.beginPath(); ctx.arc(W / 2 + 58 + i * 18, 66, 7, 0, 7);
    ctx.fillStyle = g.roundsWon.frost > i ? '#7fe3ff' : 'rgba(255,255,255,0.25)'; ctx.fill();
  }
  ctx.restore();
  }

  // ---- Meters: percentage, charging rate, terrain bonus, READY. ----
  // The result panel carries the stats instead, so live HUD rows hide there.
  if (game.phase !== 'result') {
    meterRow(ctx, 40, 84, ember, '#ff7a1a', 'LAVA', game);
    meterRow(ctx, W - 510, 84, frost, '#3db8e8', 'ICE', game);
  }

  // ---- Terrain bar (centre, under the timer). ----
  if (game.phase !== 'result') {
  const tc = game.stage.tileCounts();
  const bx = W / 2 - 200, by = 132, bw = 400, bh = 16;
  ctx.save();
  ctx.fillStyle = 'rgba(8,10,22,0.72)'; rr(ctx, bx - 6, by - 6, bw + 12, bh + 30, 8); ctx.fill();
  const lw = bw * tc.lava / TILE_COUNT, iw = bw * tc.ice / TILE_COUNT;
  ctx.fillStyle = '#ff5a1a'; ctx.fillRect(bx, by, lw, bh);
  ctx.fillStyle = '#5c4a3e'; ctx.fillRect(bx + lw, by, bw - lw - iw, bh);
  ctx.fillStyle = '#3db8e8'; ctx.fillRect(bx + lw + (bw - lw - iw), by, iw, bh);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1; ctx.strokeRect(bx, by, bw, bh);
  ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
  ctx.fillText(`TERRAIN  LAVA ${tc.lavaPct}%  ·  ICE ${tc.icePct}%  ·  NEUTRAL ${tc.neutral}  ·  CONVERTED ${game.stage.converted}`, W / 2, by + bh + 14);
  ctx.restore();
  }

  // ---- Status icons under each health bar. ----
  if (game.phase !== 'result') {
    statusIcons(ctx, 40, 112, ember, 'left');
    statusIcons(ctx, W - 40, 112, frost, 'right');
  }

  // ---- Hazard countdown (top centre, below terrain bar). ----
  if (game.phase !== 'result') {
  const hz = game.stage.hazard;
  const fiss = game.stage.fissureCountdown;
  ctx.save(); ctx.textAlign = 'center'; ctx.font = 'bold 15px sans-serif';
  if (hz) {
    ctx.fillStyle = '#ffd23e';
    ctx.shadowColor = '#ff3d00'; ctx.shadowBlur = 10;
    ctx.fillText(hz.text + ' — ' + Math.max(1, Math.ceil(hz.warn)) + 's', W / 2, 182);
  } else if (fiss <= FISSURE_WARN) {
    ctx.fillStyle = '#ffb347';
    ctx.fillText('CRACK SPREADS IN ' + fiss + 's', W / 2, 182);
  }
  ctx.restore();
  }

  // ---- Left panel: move list + frame data (real, from moves.js). ----
  // Compact: name + damage + startup/active/recovery only. Range and
  // element live in moves.js and in combat; repeating them here is noise.
  if (game.phase !== 'result') {
    panel(ctx, 14, 178, 252, 172);
    ctx.fillStyle = '#ffd23e'; ctx.font = '900 13px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('MOVE LIST — FRAME DATA', 24, 198);
    let y = 220;
    for (const [id, f, keys] of [['ember', ember, 'F/G/H'], ['frost', frost, 'J/K/L']]) {
      ctx.fillStyle = id === 'ember' ? '#ffb347' : '#7fe3ff';
      ctx.font = '900 12px sans-serif';
      ctx.fillText((id === 'ember' ? 'EMBER ' : 'FROST ') + keys, 24, y); y += 16;
      ctx.font = '11px sans-serif'; ctx.fillStyle = '#e8ecf4';
      for (const m of moveListFor(id)) {
        ctx.fillText(`${m.name}  ${m.damage} dmg  ${m.startup}/${m.active}/${m.recovery}f`, 24, y);
        y += 15;
      }
      y += 6;
    }
  }

  // ---- Right panel: damage log + last inputs + round history. ----
  // LAST INPUT only appears once a key was actually pressed — no empty
  // "P1 — P2 —" noise row on a fresh match.
  if (game.phase !== 'result') {
    const hasInput = game.input.last1 !== '—' || game.input.last2 !== '—';
    panel(ctx, W - 266, 178, 252, hasInput ? 196 : 162);
    ctx.fillStyle = '#ffd23e'; ctx.font = '900 13px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('DAMAGE LOG', W - 256, 198);
    ctx.font = '11px sans-serif';
    let y = 218;
    const logs = game.damageLog.slice(-4);
    if (logs.length === 0) ctx.fillStyle = '#9aa3b5', ctx.fillText('No hits yet — fight!', W - 256, y);
    for (const line of logs) {
      ctx.fillStyle = line.includes('EMBER') ? '#ffb347' : '#7fe3ff';
      ctx.fillText(line, W - 256, y); y += 15;
    }
    y += 4;
    if (hasInput) {
      ctx.fillStyle = '#ffd23e'; ctx.font = '900 12px sans-serif';
      ctx.fillText('LAST INPUT', W - 256, y); y += 15;
      ctx.font = '11px sans-serif'; ctx.fillStyle = '#e8ecf4';
      ctx.fillText(`P1 ${game.input.last1}    P2 ${game.input.last2}`, W - 256, y); y += 20;
    }
    ctx.fillStyle = '#ffd23e'; ctx.font = '900 12px sans-serif';
    ctx.fillText('ROUND HISTORY', W - 256, y); y += 15;
    ctx.font = '11px sans-serif'; ctx.fillStyle = '#e8ecf4';
    const rh = game.roundHistory;
    ctx.fillText(rh.length === 0 ? 'Round 1 in progress…' : rh.map((r, i) => `R${i + 1}: ${r}`).join('   '), W - 256, y);
  }

  // ---- Combo counter (between the two fighters, above their heads). ----
  // Compact pill so it reads at a glance without covering the impact.
  for (const f of [ember, frost]) {
    if (f.combo >= 2 && game.phase === 'fight') {
      const x = (ember.x + frost.x) / 2;
      ctx.save(); ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(8,10,22,0.66)';
      rr(ctx, x - 92, 196, 184, 62, 10); ctx.fill();
      ctx.strokeStyle = f.id === 'ember' ? 'rgba(255,140,26,0.8)' : 'rgba(127,227,255,0.8)';
      ctx.lineWidth = 2; ctx.stroke();
      ctx.shadowColor = f.id === 'ember' ? '#ff5a1a' : '#3db8e8'; ctx.shadowBlur = 14;
      ctx.fillStyle = '#ffffff'; ctx.font = '900 36px sans-serif';
      ctx.fillText(f.combo + ' HITS', x, 226);
      ctx.fillStyle = '#ffd23e'; ctx.font = '900 21px sans-serif';
      ctx.fillText(f.comboDamage + ' DMG', x, 250);
      ctx.restore();
    }
  }

  // ---- Floating damage numbers. ----
  for (const fl of game.floaters) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, fl.life / fl.max);
    ctx.textAlign = 'center';
    ctx.font = '900 ' + fl.size + 'px sans-serif';
    ctx.shadowColor = fl.color; ctx.shadowBlur = 14;
    ctx.fillStyle = fl.color;
    ctx.fillText(fl.text, fl.x, fl.y);
    ctx.restore();
  }

  // ---- Banners (FIGHT! / KO / round / match / specials). Special
  // announcements are SHORT and SMALL: the effect is the focus, not the
  // text. Frozen screenshot scenes put the banner above the fighters'
  // heads; live play keeps it mid-screen.
  if (game.banner) {
    const by = game.frozen ? 196 : 330;
    const size = Math.min(game.banner.size || 72, game.frozen ? 34 : 88);
    ctx.save(); ctx.textAlign = 'center';
    ctx.font = '900 ' + size + 'px sans-serif';
    const tw = ctx.measureText(game.banner.text).width;
    const subW = game.banner.sub ? (() => { ctx.font = '900 17px sans-serif'; return ctx.measureText(game.banner.sub).width; })() : 0;
    const pw = Math.max(tw, subW) + 36;
    ctx.fillStyle = 'rgba(8,10,22,0.55)';
    rr(ctx, W / 2 - pw / 2, by - size - 6, pw, size + (game.banner.sub ? 30 : 16), 10); ctx.fill();
    ctx.shadowColor = game.banner.color || '#ff5a1a'; ctx.shadowBlur = 22;
    ctx.fillStyle = game.banner.color || '#ffffff';
    ctx.font = '900 ' + size + 'px sans-serif';
    ctx.fillText(game.banner.text, W / 2, by);
    if (game.banner.sub) {
      ctx.shadowBlur = 8; ctx.fillStyle = '#ffffff'; ctx.font = '900 17px sans-serif';
      ctx.fillText(game.banner.sub, W / 2, by + 26);
    }
    ctx.restore();
  }

  // ---- Controls hint on the title screen. ----
  if (game.phase === 'title') {
    ctx.save(); ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(8,10,22,0.78)'; rr(ctx, W / 2 - 330, 560, 660, 96, 10); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 17px sans-serif';
    ctx.fillText('P1 EMBER — A/D move · W jump · S block · F jab · G heavy · H special', W / 2, 592);
    ctx.fillText('P2 FROST — ←/→ move · ↑ jump · ↓ block · J jab · K heavy · L special', W / 2, 620);
    ctx.fillStyle = '#ffd23e'; ctx.font = '900 20px sans-serif';
    ctx.fillText(game.input.anyKey ? 'PRESS ENTER TO FIGHT' : 'PRESS ANY KEY', W / 2, 646);
    ctx.restore();
  }
}

function meterRow(ctx, x, y, f, color, terrainName, game) {
  const rate = game.meterRate(f);
  ctx.save();
  bar(ctx, x, y, 300, 12, f.meter / MAX_METER, color, 'rgba(20,20,30,0.85)');
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'left';
  const ready = f.meter >= SPECIAL_COST ? '  ★ SPECIAL READY' : '';
  ctx.fillText(`${f.name} METER ${Math.floor(f.meter)}%  +${rate.toFixed(1)}/s ${terrainName}${ready}`, x, y + 26);
  if (f.meter >= SPECIAL_COST) {
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath(); ctx.arc(x + 312, y + 6, 7, 0, 7); ctx.fill();
  }
  ctx.restore();
}

function statusIcons(ctx, x, y, f, side) {
  ctx.save();
  ctx.font = 'bold 13px sans-serif';
  let cx = side === 'left' ? x : x;
  ctx.textAlign = side === 'left' ? 'left' : 'right';
  if (f.burn > 0) {
    ctx.fillStyle = '#ff7a1a';
    ctx.fillText(`🔥 BURN ${f.burn.toFixed(1)}s`, cx, y + 16);
  }
  if (f.freeze > 0) {
    ctx.fillStyle = '#7fe3ff';
    ctx.fillText(`❄ FREEZE ${f.freeze.toFixed(1)}s`, cx, y + (f.burn > 0 ? 34 : 16));
  }
  ctx.restore();
}

const FISSURE_WARN = 7;

// ---- Match result panel (<=560x340, dim 0.30, loser visible beside it). ----
// Polished victory screen: MATCH COMPLETE header, big winner, correct
// 2-0 score, high-contrast panel, readable stats. The live HUD timer and
// ROUND label are hidden in this phase (drawHUD), so nothing stale shows.
export function drawResult(ctx, game) {
  ctx.save();
  ctx.fillStyle = 'rgba(4,6,14,0.30)'; ctx.fillRect(0, 0, W, GROUND_Y + 132);
  const pw = 560, ph = 340, px = W / 2 - pw / 2, py = 92;
  ctx.fillStyle = 'rgba(8,10,22,0.88)';
  rr(ctx, px, py, pw, ph, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,210,62,0.65)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1;
  rr(ctx, px + 5, py + 5, pw - 10, ph - 10, 9); ctx.stroke();
  const winner = game.winner;
  const wcolor = winner === 'ember' ? '#ffb347' : '#7fe3ff';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23e'; ctx.font = '900 15px sans-serif';
  ctx.fillText('★  MATCH COMPLETE  ★', W / 2, py + 30);
  ctx.fillStyle = wcolor; ctx.font = '900 46px sans-serif';
  ctx.shadowColor = wcolor; ctx.shadowBlur = 18;
  ctx.fillText((winner === 'ember' ? 'EMBER' : 'FROST') + ' WINS!', W / 2, py + 76);
  ctx.shadowBlur = 0;
  ctx.fillStyle = wcolor; ctx.fillRect(W / 2 - 90, py + 88, 180, 3);
  ctx.fillStyle = '#ffffff'; ctx.font = '900 17px sans-serif';
  ctx.fillText('BEST OF 3  ·  ' + game.roundsWon.ember + ' — ' + game.roundsWon.frost, W / 2, py + 114);
  ctx.textAlign = 'left';
  const s = game.matchStats();
  const tc = game.stage.tileCounts();
  const rows = [
    ['Round history', game.roundHistory.map((r, i) => `R${i + 1} ${r}`).join('   ') || '—'],
    ['Damage dealt', `EMBER ${s.ember.damageDealt}   FROST ${s.frost.damageDealt}`],
    ['Max combo', `EMBER ${s.ember.maxCombo} hits   FROST ${s.frost.maxCombo} hits`],
    ['Blocks · Specials', `EMBER ${s.ember.blocks} / ${s.ember.specials}   FROST ${s.frost.blocks} / ${s.frost.specials}`],
    ['BURN / FREEZE applied', `EMBER ${s.ember.burns} / ${s.ember.freezes}   FROST ${s.frost.burns} / ${s.frost.freezes}`],
    ['Tiles converted', `${game.stage.converted} tiles  ·  Hazard dodges ${game.stage.hazardDodges}`],
    ['Final terrain', `LAVA ${tc.lavaPct}%  ·  ICE ${tc.icePct}%  ·  NEUTRAL ${tc.neutral}`],
  ];
  let y = py + 142;
  for (const [k, v] of rows) {
    ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 13px sans-serif';
    ctx.fillText(k, px + 24, y);
    ctx.fillStyle = '#f2f5fa'; ctx.font = '13px sans-serif';
    ctx.fillText(v, px + 196, y);
    y += 24;
  }
  ctx.textAlign = 'center'; ctx.fillStyle = '#c8cfdd'; ctx.font = 'bold 12px sans-serif';
  ctx.fillText('PRESS ENTER FOR A REMATCH', W / 2, py + ph - 14);
  ctx.restore();
}
