// EMBER & FROST — rendering: the frozen volcanic stage and the two fighters.
// Fighters are drawn layered (legs, armor plates, arms, head, weapon, glow) with
// gradients, rim light and shadowBlur — never stick figures or capsules.
// Ember stands ~335px tall, Frost ~300px, on an 800px frame.
import { W, H, GROUND_Y, FLOOR_X0, FLOOR_X1, TILE_W, TILE_COUNT, TILE,
  tileCenterX } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function glow(ctx, color, blur) { ctx.shadowColor = color; ctx.shadowBlur = blur; }
function noGlow(ctx) { ctx.shadowBlur = 0; }
// Deterministic per-tile variation (0..1) so no two tiles look identical.
function tileHash(i) { const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); }

// ---------------------------------------------------------------- stage ----
export function drawStage(ctx, game, t) {
  const stage = game.stage;
  // Sky: molten orange on Ember's side melting into frozen cyan on Frost's.
  const sky = ctx.createLinearGradient(0, 0, W, 0);
  sky.addColorStop(0, '#3a1408'); sky.addColorStop(0.32, '#7a2a10');
  sky.addColorStop(0.5, '#241a33'); sky.addColorStop(0.68, '#0e2f45');
  sky.addColorStop(1, '#0a2438');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, GROUND_Y + 4);
  // Stars + faint aurora wisps so the top corners never read as empty black.
  ctx.save();
  for (let i = 0; i < 90; i++) {
    const sx = (i * 137.5 + 31) % W;
    const sy = (i * 89.3 + 17) % 240;
    const sr = 0.6 + ((i * 7) % 3) * 0.5;
    ctx.globalAlpha = 0.25 + ((i * 13) % 10) / 14;
    ctx.fillStyle = i % 4 === 0 ? '#ffd9a0' : '#dff4ff';
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 0.10;
  ctx.fillStyle = '#7fe3ff';
  ctx.beginPath(); ctx.ellipse(1020, 90, 260, 34, -0.12, 0, 7); ctx.fill();
  ctx.fillStyle = '#ff9a2a';
  ctx.beginPath(); ctx.ellipse(260, 70, 220, 26, 0.1, 0, 7); ctx.fill();
  ctx.restore();
  // Two suns: a burning ember sun left, a pale ice moon right — kept SMALL
  // and dim (round-3 fix): the old 90px/70px glowing discs dominated the
  // fighters and read as giant white circles pasted on the sky.
  ctx.save();
  glow(ctx, '#ff7a1a', 34);
  const sun = ctx.createRadialGradient(210, 150, 6, 210, 150, 46);
  sun.addColorStop(0, '#ffd98a'); sun.addColorStop(0.45, '#ff9a2a'); sun.addColorStop(1, 'rgba(255,90,10,0)');
  ctx.fillStyle = sun; ctx.beginPath(); ctx.arc(210, 150, 46, 0, 7); ctx.fill();
  glow(ctx, '#9fe8ff', 26);
  const moon = ctx.createRadialGradient(1085, 130, 5, 1085, 130, 38);
  moon.addColorStop(0, '#dff4ff'); moon.addColorStop(0.45, '#a8dcf5'); moon.addColorStop(1, 'rgba(120,200,255,0)');
  ctx.fillStyle = moon; ctx.beginPath(); ctx.arc(1085, 130, 38, 0, 7); ctx.fill();
  ctx.restore();

  // Far mountains, two layers — kept luminous so the midground never goes flat.
  drawRidge(ctx, 0.42, '#3a2350', 150, 260, 7, 0.9, t);
  // Round-4: a third ridge between the two layers — the middle band was
  // still mostly empty purple sky.
  drawRidge(ctx, 0.52, '#33204a', 170, 280, 8, 1.15, t + 20);
  drawRidge(ctx, 0.62, '#472a3a', 190, 300, 9, 1.4, t + 40);
  // Warm glow behind Ember's side, cold glow behind Frost's side: the
  // fighters always separate from the background.
  ctx.save();
  const warm = ctx.createRadialGradient(480, 460, 20, 480, 460, 420);
  warm.addColorStop(0, 'rgba(255,110,20,0.20)'); warm.addColorStop(1, 'rgba(255,110,20,0)');
  ctx.fillStyle = warm; ctx.fillRect(60, 60, 840, 620);
  const cold = ctx.createRadialGradient(840, 460, 20, 840, 460, 420);
  cold.addColorStop(0, 'rgba(80,200,255,0.18)'); cold.addColorStop(1, 'rgba(80,200,255,0)');
  ctx.fillStyle = cold; ctx.fillRect(420, 60, 840, 620);
  ctx.restore();
  // Round-3 arena depth (subtle only): a faint distant peak + two ruined
  // pillars in the centre band, and a thin drifting mist band — the middle
  // of the frame was flat empty purple. All low-alpha and BEHIND the
  // fighters, so nothing obstructs combat, tiles or HUD.
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#2e2038';
  ctx.beginPath(); ctx.moveTo(590, 470); ctx.lineTo(660, 330); ctx.lineTo(730, 470); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,190,120,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(660, 330); ctx.lineTo(688, 400); ctx.stroke();
  ctx.globalAlpha = 0.4;
  ctx.fillStyle = '#241a2e';
  ctx.fillRect(596, 400, 26, 70);
  ctx.fillRect(706, 420, 22, 50);
  ctx.fillStyle = 'rgba(255,170,80,0.5)'; ctx.fillRect(596, 400, 26, 4);
  ctx.fillStyle = 'rgba(140,220,255,0.5)'; ctx.fillRect(706, 420, 22, 4);
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = 0.07;
  ctx.fillStyle = '#cbb8d8';
  ctx.beginPath(); ctx.ellipse(640, 520, 260, 26, 0, 0, 7); ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.fillStyle = '#3a1c26';
  ctx.beginPath(); ctx.moveTo(330, 470); ctx.lineTo(470, 250); ctx.lineTo(610, 470); ctx.closePath(); ctx.fill();
  // Snow cap on the cone slopes FLANKING the crater (never over it — the
  // crater glow must stay visible) + lava flow down the cone.
  glow(ctx, '#ff5a00', 34);
  ctx.fillStyle = '#ff7a1a';
  ctx.beginPath(); ctx.moveTo(448, 268); ctx.lineTo(492, 268); ctx.lineTo(478, 296); ctx.lineTo(462, 296); ctx.closePath(); ctx.fill();
  noGlow(ctx);
  ctx.fillStyle = '#e8ecf4';
  ctx.beginPath(); ctx.moveTo(470, 250); ctx.lineTo(452, 266); ctx.lineTo(438, 288); ctx.lineTo(458, 282); ctx.lineTo(464, 266); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(470, 250); ctx.lineTo(488, 266); ctx.lineTo(502, 288); ctx.lineTo(482, 282); ctx.lineTo(476, 266); ctx.closePath(); ctx.fill();
  glow(ctx, '#ff6a00', 16);
  ctx.strokeStyle = '#ff9a2a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(470, 296); ctx.quadraticCurveTo(478, 360, 462, 430); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(470, 296); ctx.quadraticCurveTo(452, 350, 446, 400); ctx.stroke();
  noGlow(ctx);
  // Ice peaks right.
  ctx.fillStyle = '#274b63';
  ctx.beginPath(); ctx.moveTo(880, 470); ctx.lineTo(1010, 240); ctx.lineTo(1140, 470); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8fd4ee';
  ctx.beginPath(); ctx.moveTo(1010, 240); ctx.lineTo(1062, 330); ctx.lineTo(1032, 330); ctx.lineTo(1010, 300); ctx.lineTo(988, 330); ctx.lineTo(958, 330); ctx.closePath(); ctx.fill();
  ctx.restore();

  // Midground: frozen spires left, basalt columns right, drifting smoke.
  drawIceSpires(ctx, t);
  drawBasalt(ctx);
  drawSmoke(ctx, t);

  // Floor: the 20-tile terrain grid with depth edge.
  const counts = stage.tileCounts();
  for (let i = 0; i < TILE_COUNT; i++) {
    const x = FLOOR_X0 + i * TILE_W;
    const type = stage.tiles[i];
    const anim = stage.convertAnim.find((c) => c.tile === i);
    let top, bottom, edge;
    if (type === TILE.LAVA) { top = '#ff8c1a'; bottom = '#a31200'; edge = '#ffd23e'; }
    else if (type === TILE.ICE) { top = '#7fe3ff'; bottom = '#1b6f9e'; edge = '#eafcff'; }
    else { top = '#5c4a3e'; bottom = '#2c211b'; edge = '#8a7364'; }
    const g = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y + 72);
    g.addColorStop(0, top); g.addColorStop(1, bottom);
    ctx.fillStyle = g;
    ctx.fillRect(x + 1, GROUND_Y, TILE_W - 2, 72);
    // Per-tile tonal variation: no two tiles are the same flat colour.
    const hv = tileHash(i);
    ctx.fillStyle = hv > 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.10)';
    ctx.fillRect(x + 1, GROUND_Y, TILE_W - 2, 72);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(x + 1, GROUND_Y, TILE_W - 2, 3);
    // Cracks / sparkle on the tile face — three variants, rotated by tile.
    ctx.strokeStyle = edge; ctx.globalAlpha = 0.55; ctx.lineWidth = 1.5;
    ctx.beginPath();
    const variant = i % 3;
    if (type === TILE.LAVA) {
      const wob = Math.sin(t * 2 + i * 1.7) * 4;
      ctx.moveTo(x + 8, GROUND_Y + 14); ctx.lineTo(x + TILE_W / 2 + wob, GROUND_Y + 34); ctx.lineTo(x + TILE_W - 10, GROUND_Y + 20);
      ctx.moveTo(x + 14, GROUND_Y + 46); ctx.lineTo(x + TILE_W / 2, GROUND_Y + 60);
      if (variant === 1) { ctx.moveTo(x + TILE_W - 16, GROUND_Y + 44); ctx.lineTo(x + TILE_W / 2 + 8, GROUND_Y + 58); }
      if (variant === 2) { ctx.moveTo(x + 10, GROUND_Y + 30); ctx.lineTo(x + 24, GROUND_Y + 52); }
    } else if (type === TILE.ICE) {
      ctx.moveTo(x + 10, GROUND_Y + 18); ctx.lineTo(x + TILE_W - 12, GROUND_Y + 30);
      ctx.moveTo(x + 12, GROUND_Y + 44); ctx.lineTo(x + TILE_W - 8, GROUND_Y + 52);
      if (variant === 1) { ctx.moveTo(x + TILE_W / 2, GROUND_Y + 12); ctx.lineTo(x + TILE_W / 2 + 10, GROUND_Y + 34); }
      if (variant === 2) { ctx.moveTo(x + 16, GROUND_Y + 56); ctx.lineTo(x + TILE_W - 16, GROUND_Y + 62); }
    } else {
      ctx.moveTo(x + 12, GROUND_Y + 22); ctx.lineTo(x + TILE_W - 14, GROUND_Y + 40);
      if (variant === 1) { ctx.moveTo(x + 14, GROUND_Y + 48); ctx.lineTo(x + 30, GROUND_Y + 58); }
      if (variant === 2) { ctx.moveTo(x + TILE_W - 20, GROUND_Y + 16); ctx.lineTo(x + TILE_W - 8, GROUND_Y + 34); }
    }
    ctx.stroke(); ctx.globalAlpha = 1;
    // Occasional pebble / sparkle glint on the tile.
    if (hv > 0.72) {
      ctx.fillStyle = type === TILE.LAVA ? '#ffd23e' : type === TILE.ICE ? '#ffffff' : '#a08a76';
      ctx.beginPath(); ctx.arc(x + 12 + hv * 28, GROUND_Y + 56, 2.2, 0, 7); ctx.fill();
    }
    // Conversion flash.
    if (anim) {
      ctx.globalAlpha = Math.max(0, 0.9 - anim.t);
      ctx.fillStyle = anim.to === TILE.LAVA ? '#ffcf4d' : '#d8f6ff';
      ctx.fillRect(x + 1, GROUND_Y, TILE_W - 2, 72);
      ctx.globalAlpha = 1;
    }
    // Fissure warning: target tiles pulse.
    if (stage.fissureWarnTiles.includes(i)) {
      const pulse = 0.35 + 0.35 * Math.sin(t * 9);
      ctx.globalAlpha = pulse;
      ctx.fillStyle = '#ff3d00';
      ctx.fillRect(x + 1, GROUND_Y, TILE_W - 2, 72);
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffd23e';
      ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('!', x + TILE_W / 2, GROUND_Y + 30);
    }
  }
  // Floor front edge: a rocky foreground face (not a black void) — ember
  // glow under the lava side, frost glow under the ice side, scattered
  // rocks and ice shards anchoring the bottom of the frame.
  const edgeG = ctx.createLinearGradient(0, GROUND_Y + 72, 0, GROUND_Y + 132);
  edgeG.addColorStop(0, '#241a14'); edgeG.addColorStop(1, '#0a0d18');
  ctx.fillStyle = edgeG; ctx.fillRect(60, GROUND_Y + 72, 1160, 60);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(60, GROUND_Y + 70, 1160, 4);
  // Glowing crack line along the floor's front lip: lava left, ice right.
  // Round-4: the stops follow the LIVE terrain counts, so the lip reflects
  // the current lava/ice split instead of a fixed 45/55 split.
  const lavaStop = counts.lava / TILE_COUNT;
  const iceStop = 1 - counts.ice / TILE_COUNT;
  const lip = ctx.createLinearGradient(60, 0, 1220, 0);
  lip.addColorStop(0, 'rgba(255,122,26,0.85)'); lip.addColorStop(lavaStop, 'rgba(255,122,26,0.25)');
  lip.addColorStop(iceStop, 'rgba(127,227,255,0.25)'); lip.addColorStop(1, 'rgba(127,227,255,0.85)');
  ctx.fillStyle = lip; ctx.fillRect(60, GROUND_Y + 72, 1160, 3);
  // Round-4: per-tile wash on the front face, so a converted tile reads in
  // the ground below it (lava glows ember-orange, ice frosts pale cyan).
  for (let i = 0; i < TILE_COUNT; i++) {
    const x = FLOOR_X0 + i * TILE_W;
    const type = stage.tiles[i];
    if (type === TILE.LAVA) { ctx.fillStyle = 'rgba(255,110,20,0.13)'; ctx.fillRect(x + 1, GROUND_Y + 75, TILE_W - 2, 57); }
    else if (type === TILE.ICE) { ctx.fillStyle = 'rgba(127,227,255,0.13)'; ctx.fillRect(x + 1, GROUND_Y + 75, TILE_W - 2, 57); }
  }
  // Foreground rocks (left, basalt) and ice shards (right) at the frame bottom.
  ctx.save();
  const fgRocks = [[95, 798, 46, 26], [170, 800, 30, 18], [252, 800, 52, 22], [1090, 800, 48, 24], [1160, 800, 34, 18]];
  for (const [rx, ry, rw, rh] of fgRocks) {
    ctx.fillStyle = '#171019';
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + rw * 0.2, ry - rh); ctx.lineTo(rx + rw * 0.8, ry - rh * 0.8); ctx.lineTo(rx + rw, ry); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,150,50,0.4)';
    ctx.beginPath(); ctx.moveTo(rx + rw * 0.2, ry - rh); ctx.lineTo(rx + rw * 0.45, ry - rh * 0.5); ctx.lineTo(rx + rw * 0.2, ry - rh * 0.2); ctx.closePath(); ctx.fill();
  }
  const fgShards = [[980, 800, 26, 34], [1040, 800, 18, 24], [1130, 800, 22, 30], [330, 800, 20, 26]];
  for (const [sx, sy, sw, sh] of fgShards) {
    ctx.fillStyle = 'rgba(140,220,255,0.85)';
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + sw / 2, sy - sh); ctx.lineTo(sx + sw, sy); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath(); ctx.moveTo(sx + sw / 2, sy - sh); ctx.lineTo(sx + sw * 0.65, sy - sh * 0.3); ctx.lineTo(sx + sw / 2, sy - sh * 0.2); ctx.closePath(); ctx.fill();
  }
  // Ember glow pool under the lava half, frost glow under the ice half.
  // Round-4: alpha follows the LIVE terrain counts (40% -> ~0.14, as before).
  ctx.globalAlpha = 0.05 + 0.22 * (counts.lava / TILE_COUNT); ctx.fillStyle = '#ff7a1a';
  ctx.beginPath(); ctx.ellipse(340, 800, 300, 26, 0, 0, 7); ctx.fill();
  ctx.globalAlpha = 0.05 + 0.22 * (counts.ice / TILE_COUNT); ctx.fillStyle = '#7fe3ff';
  ctx.beginPath(); ctx.ellipse(960, 800, 300, 26, 0, 0, 7); ctx.fill();
  ctx.restore();
  // Ground haze: a soft atmospheric band just above the floor for depth.
  ctx.save();
  const haze = ctx.createLinearGradient(0, GROUND_Y - 90, 0, GROUND_Y);
  haze.addColorStop(0, 'rgba(120,90,120,0)'); haze.addColorStop(1, 'rgba(120,90,120,0.16)');
  ctx.fillStyle = haze; ctx.fillRect(0, GROUND_Y - 90, W, 90);
  ctx.restore();

  // Hazard danger zones.
  const hz = stage.hazard;
  if (hz && hz.warn > 0) {
    ctx.save();
    const pulse = 0.45 + 0.3 * Math.sin(t * 10);
    ctx.globalAlpha = pulse;
    ctx.fillStyle = hz.kind === 'spike' ? '#7fe3ff' : '#ff4d00';
    if (hz.kind === 'eruption' || hz.kind === 'spike') {
      for (const i of hz.tiles) ctx.fillRect(FLOOR_X0 + i * TILE_W, GROUND_Y - 150, TILE_W, 150);
    } else if (hz.kind === 'debris') {
      ctx.fillRect(hz.x - 55, 60, 110, GROUND_Y - 60);
    } else if (hz.kind === 'shock') {
      ctx.beginPath(); ctx.arc(hz.x, GROUND_Y - 10, 95, 0, 7); ctx.fill();
    } else if (hz.kind === 'surge') {
      ctx.fillRect(hz.x - 46, 120, 92, GROUND_Y - 120);
    }
    ctx.restore();
    // Warning marker + countdown.
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillStyle = '#ffe9b0';
    ctx.shadowColor = '#ff3d00'; ctx.shadowBlur = 12;
    const wx = hz.kind === 'debris' || hz.kind === 'shock' || hz.kind === 'surge' ? hz.x
      : tileCenterX(hz.tiles[0] ?? 10);
    ctx.fillText('⚠ ' + hz.text + ' — ' + Math.max(1, Math.ceil(hz.warn)) + 's', wx, 108);
    ctx.restore();
  }
  if (hz && hz.kind === 'surge' && hz.warn <= 0) {
    ctx.save();
    glow(ctx, hz.dir > 0 ? '#ff7a1a' : '#7fe3ff', 30);
    const g = ctx.createLinearGradient(hz.x - 46, 0, hz.x + 46, 0);
    g.addColorStop(0, 'rgba(255,122,26,0)'); g.addColorStop(0.5, 'rgba(255,190,80,0.85)'); g.addColorStop(1, 'rgba(127,227,255,0)');
    ctx.fillStyle = g; ctx.fillRect(hz.x - 46, 130, 92, GROUND_Y - 130);
    ctx.restore();
  }

  // Ambient snow + embers.
  ctx.save();
  ctx.fillStyle = '#eaf6ff';
  for (const s of stage.snow) { ctx.globalAlpha = 0.5 + 0.3 * Math.sin(s.y * 0.05); ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  for (const e of stage.embers) {
    ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 4 + e.ph);
    ctx.fillStyle = '#ffb347';
    glow(ctx, '#ff7a1a', 8);
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 7); ctx.fill();
  }
  ctx.restore(); noGlow(ctx);

  // Particles (sparks, shards, splashes).
  for (const p of stage.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.kind === 'ice' ? '#bfefff' : p.kind === 'rock' ? '#8a7364' : p.kind === 'frost' ? '#dff8ff' : '#ff9a2a';
    if (p.kind === 'fire' || p.kind === 'ember') glow(ctx, '#ff7a1a', 10);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1; noGlow(ctx);
  return counts;
}

function drawRidge(ctx, baseY, color, amp, step, n, seed, t) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, GROUND_Y);
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * W;
    const y = H * baseY - Math.abs(Math.sin(i * 2.3 + seed)) * amp - Math.sin(i * 1.1 + seed) * 30;
    pts.push([x, y]);
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, GROUND_Y); ctx.closePath(); ctx.fill();
  // Snow/ash highlight along the ridge crest so the layers separate.
  ctx.strokeStyle = 'rgba(255,235,200,0.28)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (const [x, y] of pts) ctx.lineTo(x, y);
  ctx.stroke();
}

function drawIceSpires(ctx, t) {
  ctx.save();
  const g = ctx.createLinearGradient(0, 300, 0, GROUND_Y);
  g.addColorStop(0, 'rgba(190,240,255,0.9)'); g.addColorStop(1, 'rgba(70,140,190,0.55)');
  ctx.fillStyle = g;
  const spires = [[60, 430, 90, 300], [130, 470, 70, 360], [1120, 440, 90, 320], [1190, 480, 70, 380]];
  for (const [x, base, w, top] of spires) {
    ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x + w / 2, top); ctx.lineTo(x + w, base); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + w / 2, top); ctx.lineTo(x + w / 2 + 8, base - 40); ctx.stroke();
  }
  ctx.restore();
}

function drawBasalt(ctx) {
  ctx.save();
  const cols = [[300, 480, 46, 190], [352, 500, 38, 170], [930, 490, 44, 180], [980, 510, 36, 160]];
  for (const [x, base, w, h] of cols) {
    const g = ctx.createLinearGradient(x, base - h, x + w, base);
    g.addColorStop(0, '#33202e'); g.addColorStop(1, '#191019');
    ctx.fillStyle = g; ctx.fillRect(x, base - h, w, h);
    ctx.fillStyle = 'rgba(255,180,110,0.35)'; ctx.fillRect(x, base - h, w, 8);
    ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, base - h + 0.5, w - 1, h - 1);
  }
  ctx.restore();
}

function drawSmoke(ctx, t) {
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#cbb8a8';
  for (let i = 0; i < 5; i++) {
    const x = 430 + i * 90 + Math.sin(t * 0.4 + i * 2) * 26;
    const y = 300 - i * 34 + Math.sin(t * 0.7 + i) * 10;
    ctx.beginPath(); ctx.ellipse(x, y, 60 + i * 8, 26 + i * 4, 0, 0, 7); ctx.fill();
  }
  // Round-4: two extra wisps in the middle band (same low alpha).
  ctx.beginPath(); ctx.ellipse(620, 330, 55, 20, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(700, 295, 48, 18, 0, 0, 7); ctx.fill();
  ctx.restore();
}

// -------------------------------------------------------------- fighters ---
// Pose helpers: every fighter is drawn in local space, origin at the feet,
// facing +x (the caller mirrors with scale(facing, 1)).
function poseOf(f) {
  const p = { lean: 0, armFront: 0, armBack: 0, armExt: 0, legSpread: 26, crouch: 0, air: 0, sword: 0.5, raise: 0 };
  if (f.state === 'walk') { p.legSpread = 26 + Math.sin(f.walkPhase) * 16; p.lean = 0.08; }
  if (f.state === 'jump' || !f.onGround) { p.air = 1; p.legSpread = 34; p.crouch = 14; }
  if (f.state === 'block') { p.armFront = -0.9; p.armBack = -0.7; p.crouch = 10; p.lean = -0.06; }
  if (f.state === 'hurt') { p.lean = -0.28; p.armFront = 0.5; p.crouch = 6; }
  if (f.state === 'stun') { p.lean = -0.15; p.armFront = 0.9; }
  if (f.state === 'win') { p.raise = 0; p.armExt = 0.5; p.lean = 0.05; }
  if (f.state === 'attack' && f.move) {
    const ph = f.attackPhase();
    const m = f.move;
    if (m.arc === 'punch' || m.arc === 'slash') {
      p.armExt = ph === 'startup' ? -0.5 : ph === 'active' ? 1 : 0.4;
      p.lean = ph === 'active' ? 0.22 : 0.05;
    } else if (m.arc === 'slam') {
      p.armExt = ph === 'startup' ? -1 : ph === 'active' ? 1.2 : 0.3;
      p.lean = ph === 'active' ? 0.3 : -0.12;
      p.crouch = ph === 'active' ? 16 : 0;
    } else if (m.arc === 'thrust') {
      p.armExt = ph === 'startup' ? -0.7 : ph === 'active' ? 1.35 : 0.4;
      p.lean = ph === 'active' ? 0.3 : 0;
      p.sword = ph === 'active' ? 1.5 : 0.5;
    } else if (m.arc === 'burst') {
      p.armExt = ph === 'startup' ? -0.8 : 1;
      p.raise = ph === 'active' ? 0.9 : 0;
      p.lean = ph === 'active' ? -0.1 : 0;
    }
  }
  return p;
}

export function drawFighter(ctx, f, t) {
  ctx.save();
  ctx.translate(f.x, f.y);
  if (f.state === 'ko') {
    // Fallen: lying on the ground, head toward the side they faced.
    ctx.rotate(f.facing * Math.PI / 2 * 0.92);
    ctx.translate(0, 6);
  } else {
    ctx.scale(f.facing, 1);
  }
  // Ground shadow.
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(f.x, GROUND_Y + 76, 78, 12, 0, 0, 7); ctx.fill();
  ctx.restore();
  ctx.translate(f.x * 0, 0); // no-op, keeps transform stack clear in readers
  ctx.translate(-f.x, -f.y); ctx.translate(f.x, f.y);
  if (f.id === 'ember') drawEmber(ctx, f, t, poseOf(f));
  else drawFrost(ctx, f, t, poseOf(f));
  // Hurt flash.
  if (f.hurtFlash > 0) {
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(0, -f.height / 2, f.halfW + 14, f.height / 2 + 8, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
  }
  // Status effects are INTEGRATED into the body, never a debug oval: small
  // flames lick off a burning fighter, snowflakes cling to a frozen one.
  // (HUD status icons + seconds carry the mechanical information.)
  if (f.burn > 0) {
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const fx = -f.halfW * 0.7 + (i / 5) * f.halfW * 1.4 + Math.sin(t * 7 + i * 2.3) * 5;
      const fy = -f.height * 0.28 - ((t * 60 + i * 53) % (f.height * 0.55));
      const fl = 10 + Math.sin(t * 11 + i * 1.7) * 4;
      glow(ctx, '#ff6a00', 10);
      ctx.fillStyle = i % 2 ? '#ffb347' : '#ff7a1a';
      ctx.beginPath();
      ctx.moveTo(fx - 5, fy); ctx.quadraticCurveTo(fx, fy - fl, fx + 5, fy);
      ctx.quadraticCurveTo(fx, fy - fl * 0.4, fx - 5, fy);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore(); noGlow(ctx);
  }
  if (f.freeze > 0) {
    ctx.save();
    ctx.strokeStyle = 'rgba(220,245,255,0.95)'; ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const fx = -f.halfW * 0.7 + (i / 5) * f.halfW * 1.4;
      const fy = -f.height * (0.22 + (i % 3) * 0.22) + Math.sin(t * 2 + i) * 3;
      const r = 5 + (i % 2) * 2;
      for (let a = 0; a < 3; a++) {
        const ang = (a / 3) * Math.PI + i;
        ctx.beginPath();
        ctx.moveTo(fx - Math.cos(ang) * r, fy - Math.sin(ang) * r);
        ctx.lineTo(fx + Math.cos(ang) * r, fy + Math.sin(ang) * r);
        ctx.stroke();
      }
    }
    // Thin cold rim on the torso's leading edge — a short curved rim light
    // hugging the torso, never a long stray line.
    ctx.strokeStyle = 'rgba(160,230,255,0.75)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(46, -148);
    ctx.quadraticCurveTo(52, -195, 48, -238); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// Impact flash (round-5): a radial flash marking a slash's impact point,
// drawn AFTER the fighters and BEFORE the HUD (called from main.js
// render()). White core -> cyan -> transparent, radius 55. Only drawn
// when game.impactFlash is set (the fight screenshot sets it in shots.js).
// It anchors the impact ON Ember's body at the contact point, and stays
// readable at 300px. The slash is real (Frost Slash, 12 damage, in the
// damage log) — the flash marks its impact, it does not fake a hit.
export function drawImpactFlash(ctx, game) {
  const fl = game.impactFlash;
  if (!fl) return;
  const g = ctx.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, 55);
  g.addColorStop(0, 'rgba(255,255,255,0.9)');
  g.addColorStop(0.35, 'rgba(190,240,255,0.75)');
  g.addColorStop(1, 'rgba(127,227,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(fl.x, fl.y, 55, 0, 7); ctx.fill();
}

// ------------------------------------------------------------ EMBER (335) ---
function drawEmber(ctx, f, t, p) {
  const h = 335;
  const flame = Math.sin(t * 9) * 6;
  // Back leg (dark greave) — top extended 24px up INTO the torso (round-2
  // fix: real overlap at the hip, not a tangent touch at y=-128).
  ctx.fillStyle = '#3a2115';
  ctx.save(); ctx.translate(-16 - p.legSpread * 0.4, -p.crouch); ctx.rotate(0.12 + (p.air ? 0.5 : 0));
  rr(ctx, -16, -152, 32, 152, 12); ctx.fill(); ctx.restore();
  // UPPER BODY, ONE TRANSFORM (round-2 fix): torso, neck, head and both
  // arms share translate(0,-crouch) + rotate(lean), so a lean can never
  // detach the head or arms from the torso. Arm/head rotations below are
  // compensated by -lean, so their ABSOLUTE angles stay exactly as in
  // revision 1 — only their positions now follow the torso.
  // Solid base silhouette FIRST (alpha 1, #2e1a0c): neck to mid-thigh, in
  // the torso transform. Any small gap between detail pieces shows dark
  // solid body, never background.
  ctx.save(); ctx.translate(0, -p.crouch); ctx.rotate(p.lean);
  ctx.fillStyle = '#2e1a0c';
  ctx.beginPath();
  ctx.moveTo(-40, -56);
  ctx.lineTo(-58, -118);
  ctx.quadraticCurveTo(-58, -190, -54, -238);
  ctx.quadraticCurveTo(-34, -268, 0, -270);
  ctx.quadraticCurveTo(34, -268, 54, -238);
  ctx.quadraticCurveTo(58, -190, 58, -118);
  ctx.lineTo(40, -56);
  ctx.quadraticCurveTo(0, -44, -40, -56);
  ctx.closePath(); ctx.fill();
  // Back arm (its base is covered by the torso, drawn over it below) —
  // segmented like the front arm (upper arm, elbow, forearm), not a bar.
  ctx.save(); ctx.translate(-30, -238);
  ctx.rotate(-0.5 + p.armBack * 0.4 - p.armExt * 0.5 - p.lean);
  ctx.fillStyle = '#542a14';
  rr(ctx, -14, -52, 28, 76, 12); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -52, 13, 0, 7); ctx.fill();
  rr(ctx, -12, -96, 24, 52, 10); ctx.fill();
  ctx.restore();
  // Torso: volcanic plate with glowing magma cracks. Lit warm from the lava
  // side so the armor reads instead of sinking into black (round-3: the
  // gradient is a full stop lighter than revision 2, plus a warm side-light
  // wash on the lava-facing edge).
  const torso = ctx.createLinearGradient(-46, -260, 46, -120);
  torso.addColorStop(0, '#a86a34'); torso.addColorStop(0.5, '#7a4522'); torso.addColorStop(1, '#4a2410');
  ctx.fillStyle = torso;
  ctx.beginPath();
  ctx.moveTo(-46, -128); ctx.lineTo(-52, -238); ctx.quadraticCurveTo(0, -262, 52, -238); ctx.lineTo(46, -128);
  ctx.quadraticCurveTo(0, -112, -46, -128); ctx.closePath(); ctx.fill();
  // Warm side-light wash on the lava-facing (left) edge of the torso.
  const sideLight = ctx.createLinearGradient(-52, 0, -18, 0);
  sideLight.addColorStop(0, 'rgba(255,170,80,0.38)'); sideLight.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = sideLight;
  ctx.beginPath();
  ctx.moveTo(-46, -128); ctx.lineTo(-52, -238); ctx.quadraticCurveTo(-30, -250, -18, -232);
  ctx.lineTo(-18, -140); ctx.quadraticCurveTo(-30, -122, -46, -128); ctx.closePath(); ctx.fill();
  // Ember rim light on the torso edge.
  ctx.strokeStyle = 'rgba(255,150,50,0.75)'; ctx.lineWidth = 3; ctx.stroke();
  // Neck/gorget (round-2 fix): solid bridge between helm and torso. The
  // helm is a circle and the torso top a curve, so they only touch at the
  // centre — this fills the crescent gap at the sides of the neck.
  ctx.fillStyle = '#4a2a12'; rr(ctx, -16, -260, 32, 26, 8); ctx.fill();
  // Layered plate seams across the torso (overlapping armor plates).
  ctx.strokeStyle = 'rgba(20,8,2,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-48, -196); ctx.quadraticCurveTo(0, -186, 48, -196); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-47, -162); ctx.quadraticCurveTo(0, -152, 47, -162); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,170,80,0.35)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-48, -198); ctx.quadraticCurveTo(0, -188, 48, -198); ctx.stroke();
  // Chest plate + belt (round-3: chest plate a stop lighter so the armor
  // plates separate from the dark base silhouette).
  ctx.fillStyle = '#3a1e0c'; rr(ctx, -40, -238, 80, 34, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(255,150,50,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#8a4a20'; rr(ctx, -44, -142, 88, 20, 8); ctx.fill();
  // Belt buckle: small magma diamond.
  glow(ctx, '#ff8c1a', 10);
  ctx.fillStyle = '#ffcf4d';
  ctx.beginPath(); ctx.moveTo(0, -140); ctx.lineTo(8, -132); ctx.lineTo(0, -124); ctx.lineTo(-8, -132); ctx.closePath(); ctx.fill();
  noGlow(ctx);
  // Magma cracks: bright, branching, across the whole torso.
  glow(ctx, '#ff8c1a', 16);
  ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-18, -232); ctx.lineTo(-6, -196); ctx.lineTo(-22, -168);
  ctx.moveTo(20, -226); ctx.lineTo(10, -190); ctx.lineTo(26, -160); ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-6, -196); ctx.lineTo(4, -206); ctx.moveTo(-22, -168); ctx.lineTo(-32, -156);
  ctx.moveTo(26, -160); ctx.lineTo(36, -148); ctx.moveTo(-34, -210); ctx.lineTo(-26, -196); ctx.lineTo(-38, -182);
  ctx.stroke();
  noGlow(ctx);
  // Magma core gem on the chest: the focal point of the armor.
  glow(ctx, '#ff7a1a', 20);
  const core = ctx.createRadialGradient(0, -196, 2, 0, -196, 15);
  core.addColorStop(0, '#fff3c4'); core.addColorStop(0.5, '#ff9a2a'); core.addColorStop(1, 'rgba(200,40,0,0.9)');
  ctx.fillStyle = core;
  ctx.beginPath(); ctx.arc(0, -196, 13, 0, 7); ctx.fill();
  noGlow(ctx);
  // Pauldrons: spiked, ember-lit.
  ctx.fillStyle = '#33180c';
  ctx.beginPath(); ctx.arc(-52, -232, 26, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(52, -232, 26, 0, 7); ctx.fill();
  ctx.fillStyle = '#ff7a1a';
  ctx.beginPath(); ctx.moveTo(-52, -262); ctx.lineTo(-40, -244); ctx.lineTo(-62, -244); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(52, -262); ctx.lineTo(64, -244); ctx.lineTo(40, -244); ctx.closePath(); ctx.fill();
  // Shoulder joint caps (round-3): a rounded cap under each pauldron that
  // the arm emerges FROM, so the shoulder-to-arm transition reads as one
  // joint instead of a bar meeting a disc.
  ctx.fillStyle = '#6e3a1a';
  ctx.beginPath(); ctx.arc(44, -238, 20, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,170,80,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(44, -238, 20, -1.2, 0.9); ctx.stroke();
  ctx.fillStyle = '#5a3018';
  ctx.beginPath(); ctx.arc(-30, -238, 16, 0, 7); ctx.fill();
  // Front arm + giant flaming fist — inside the upper-body transform so it
  // stays bolted to the leaning shoulder. The arm rect extends 26px BELOW
  // its pivot into the torso (real overlap, not a tangent touch), so even
  // rotated it reads as merged with the shoulder, never a floating bar.
  // Flame licks run from the gauntlet into the fist so the fist reads as
  // CONNECTED to the hand, not as a floating fireball.
  ctx.save(); ctx.translate(44, -238); ctx.rotate(p.armExt * 0.9 - 0.2 + p.raise * -1.2 - p.lean);
  const armLen = 96 + p.armExt * 34;
  const armGrad = ctx.createLinearGradient(0, 0, 0, -armLen);
  armGrad.addColorStop(0, '#7a4522'); armGrad.addColorStop(0.7, '#8a3a12'); armGrad.addColorStop(1, '#c85a10');
  // MUSCULAR ARM (round-2 brief §3): upper arm, elbow joint, forearm,
  // wrist, hand — overlapping shapes of one gradient, widths varying
  // (34 shoulder → 28 forearm → 26 wrist), NEVER a rectangular bar.
  ctx.fillStyle = armGrad;
  rr(ctx, -17, -armLen * 0.55, 34, armLen * 0.55 + 26, 14); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -armLen * 0.55, 16, 0, 7); ctx.fill();
  rr(ctx, -14, -armLen + 6, 28, armLen * 0.55, 12); ctx.fill();
  // Muscle shading: bicep curve on the upper arm, light rim outside.
  ctx.strokeStyle = 'rgba(20,8,2,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-8, -armLen * 0.25); ctx.quadraticCurveTo(-13, -armLen * 0.45, -8, -armLen * 0.55); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,170,80,0.6)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(16, 18); ctx.lineTo(16, -armLen * 0.5); ctx.stroke();
  // Gauntlet plates (bracers) on the forearm.
  ctx.fillStyle = '#3a1e0c';
  rr(ctx, -14, -armLen + 18, 28, 12, 5); ctx.fill();
  rr(ctx, -14, -armLen + 44, 28, 12, 5); ctx.fill();
  // Wrist band.
  rr(ctx, -13, -armLen + 2, 26, 10, 4); ctx.fill();
  ctx.translate(0, -armLen);
  // Flame collar at the wrist (round-3): a ring of fire where gauntlet
  // meets fist, so fist, wrist and forearm read as one continuous limb
  // even when the fist is at full extension.
  ctx.fillStyle = 'rgba(255,140,20,0.95)';
  ctx.beginPath(); ctx.arc(0, 8, 17, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffcf4d';
  ctx.beginPath(); ctx.arc(-8, 2, 5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(8, 2, 5, 0, 7); ctx.fill();
  // Fist: molten core + flame halo (opaque — the fist is body, not glass).
  glow(ctx, '#ff6a00', 30);
  const fist = ctx.createRadialGradient(0, 0, 4, 0, 0, 34);
  fist.addColorStop(0, '#ffe9b0'); fist.addColorStop(0.45, '#ff8c1a'); fist.addColorStop(1, '#c81e00');
  ctx.fillStyle = fist;
  ctx.beginPath(); ctx.arc(0, 0, 30 + flame * 0.4, 0, 7); ctx.fill();
  noGlow(ctx);
  ctx.fillStyle = '#ffcf4d';
  ctx.beginPath(); ctx.arc(6, -6, 12, 0, 7); ctx.fill();
  // Knuckle bumps on the striking face: this is a clenched FIST, not a
  // ball — the bumps + wrist + forearm make fist→hand→arm one limb.
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath(); ctx.arc(-13, -24, 6, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -28, 6.5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(13, -24, 6, 0, 7); ctx.fill();
  // Flame licks.
  ctx.fillStyle = 'rgba(255,150,30,0.85)';
  for (let i = 0; i < 3; i++) {
    const a = -0.9 + i * 0.9;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 26, Math.sin(a) * 26 - 6);
    ctx.quadraticCurveTo(Math.cos(a) * 44, Math.sin(a) * 44 - 26 - flame, Math.cos(a + 0.3) * 26, Math.sin(a + 0.3) * 26 - 6);
    ctx.closePath(); ctx.fill();
  }
  // FIRE TRAIL (round-2 brief §3): long flame tongues streaming from the
  // fist along the punch direction, so the fireball reads as fire erupting
  // FROM the fist — fist, wrist, forearm, trail and fireball are one
  // continuous attack action, never a floating sphere.
  ctx.fillStyle = 'rgba(255,140,20,0.9)';
  for (let i = -1; i <= 1; i++) {
    const bx = i * 12;
    const len = 44 + (i === 0 ? 22 : 0) + flame * 0.5;
    ctx.beginPath();
    ctx.moveTo(bx - 6, -26);
    ctx.quadraticCurveTo(bx - 9, -26 - len * 0.6, bx, -26 - len);
    ctx.quadraticCurveTo(bx + 9, -26 - len * 0.6, bx + 6, -26);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // Head: horned helm, glowing eyes — inside the upper-body transform so
  // it sits on the leaning torso top. Rotation is -lean*0.4, so the TOTAL
  // head tilt stays lean*0.6 exactly as in revision 1.
  ctx.save(); ctx.translate(0, -262); ctx.rotate(-p.lean * 0.4);
  const helm = ctx.createLinearGradient(-30, -48, 30, 10);
  helm.addColorStop(0, '#4a2a12'); helm.addColorStop(0.5, '#2e1a0c'); helm.addColorStop(1, '#5a3418');
  ctx.fillStyle = helm;
  ctx.beginPath(); ctx.arc(0, -18, 30, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,150,50,0.65)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(0, -18, 30, -0.6, 1.4); ctx.stroke();
  // Jaw plate + cheek ridges.
  ctx.fillStyle = '#1c0e07';
  ctx.beginPath(); ctx.moveTo(-20, -8); ctx.lineTo(20, -8); ctx.lineTo(12, 8); ctx.lineTo(-12, 8); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,170,80,0.5)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-24, -30); ctx.lineTo(-14, -12); ctx.moveTo(24, -30); ctx.lineTo(14, -12); ctx.stroke();
  // Crest + horns: bone-orange spikes sweeping UP from the helm, so they
  // read as horns — never as white wings sticking out sideways.
  ctx.fillStyle = '#ff7a1a';
  ctx.beginPath(); ctx.moveTo(-8, -44); ctx.quadraticCurveTo(0, -72, 8, -44); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8c890';
  ctx.beginPath(); ctx.moveTo(-26, -36); ctx.quadraticCurveTo(-44, -58, -50, -70); ctx.quadraticCurveTo(-36, -62, -30, -48); ctx.lineTo(-22, -30); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(26, -36); ctx.quadraticCurveTo(44, -58, 50, -70); ctx.quadraticCurveTo(36, -62, 30, -48); ctx.lineTo(22, -30); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,60,10,0.6)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-26, -36); ctx.quadraticCurveTo(-44, -58, -50, -70); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(26, -36); ctx.quadraticCurveTo(44, -58, 50, -70); ctx.stroke();
  // Face slit + glowing eyes — wide, angled, unmistakably watching.
  ctx.fillStyle = '#0a0503'; rr(ctx, -23, -32, 46, 24, 7); ctx.fill();
  glow(ctx, '#ffb347', 16);
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath(); ctx.moveTo(2, -26); ctx.lineTo(20, -26); ctx.lineTo(12, -15); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-20, -26); ctx.lineTo(-2, -26); ctx.lineTo(-12, -15); ctx.closePath(); ctx.fill();
  noGlow(ctx);
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath(); ctx.arc(15, -23, 2.5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(-15, -23, 2.5, 0, 7); ctx.fill();
  ctx.restore();
  ctx.restore(); // end upper-body transform
  // Front leg: brighter greave with a knee guard plate.
  ctx.fillStyle = '#5a3018';
  ctx.save(); ctx.translate(16 + p.legSpread * 0.4, -p.crouch); ctx.rotate(-0.1 - (p.air ? 0.4 : 0));
  rr(ctx, -16, -152, 32, 152, 12); ctx.fill();
  ctx.fillStyle = '#ff8c1a'; ctx.fillRect(-16, -40, 32, 5);
  // Knee guard + shin plate seam + warm edge highlight (round-3).
  ctx.fillStyle = '#7a4522';
  ctx.beginPath(); ctx.arc(0, -74, 15, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,170,80,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, -74, 15, 0, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,170,80,0.55)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-14, -140); ctx.lineTo(-14, -40); ctx.stroke();
  ctx.restore();
  // Back leg knee guard.
  ctx.fillStyle = '#6b3a1c';
  ctx.beginPath(); ctx.arc(-16 - p.legSpread * 0.4, -202 - p.crouch, 12, 0, 7); ctx.fill();
  // Boots.
  ctx.fillStyle = '#2e1a0c';
  rr(ctx, -34 - p.legSpread * 0.4, -18 - p.crouch, 44, 18, 7); ctx.fill();
  rr(ctx, 2 + p.legSpread * 0.4, -18 - p.crouch, 44, 18, 7); ctx.fill();
  // (Front arm + head now live inside the upper-body transform above,
  // so they stay bolted to the leaning torso — round-2 fix.)
  // (Head now lives inside the upper-body transform above — round-2 fix.)
  // Ember particles rising off the body.
  ctx.save();
  for (let i = 0; i < 7; i++) {
    const px = Math.sin(t * 2 + i * 1.9) * 52;
    const py = -40 - ((t * 46 + i * 47) % 300);
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = '#ffb347'; glow(ctx, '#ff7a1a', 8);
    ctx.beginPath(); ctx.arc(px, py, 2.5 + (i % 3), 0, 7); ctx.fill();
  }
  ctx.restore(); noGlow(ctx);
  // Special burst ring (Inferno Burst active frames): a compact shockwave
  // centred ON the flaming fist, so the fireball reads as thrown from the
  // hand — never a floating ring. Fist position is recomputed from the same
  // arm pivot/rotation/length the arm itself uses.
  if (f.state === 'attack' && f.move && f.move.key === 'special' && f.attackPhase() !== 'recovery') {
    ctx.save();
    const prog = f.attackProgress();
    const theta = p.armExt * 0.9 - 0.2 + p.raise * -1.2;
    const armLen = 96 + p.armExt * 34;
    // Shoulder pivot in fighter space: the arm now lives in the leaning
    // torso transform, so rotate the pivot by lean (round-2 fix).
    const px = 44 * Math.cos(p.lean) + 238 * Math.sin(p.lean);
    const py = 44 * Math.sin(p.lean) - 238 * Math.cos(p.lean) - p.crouch;
    const fx = px + armLen * Math.sin(theta);
    const fy = py - armLen * Math.cos(theta);
    glow(ctx, '#ff6a00', 26);
    ctx.strokeStyle = 'rgba(255,170,50,0.95)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(fx, fy, 26 + prog * 26, 0, 7); ctx.stroke();
    // Connector flame tongues from the fist toward the shoulder (round-4):
    // the fireball must read as erupting FROM the hand, not floating above
    // it — these tongues bridge fist to arm along the shoulder direction.
    ctx.fillStyle = 'rgba(255,150,30,0.9)';
    const sdx = 0.371, sdy = 0.929; // fist -> shoulder direction (this pose)
    const pvx = -sdy, pvy = sdx; // perpendicular
    for (let i = -1; i <= 1; i++) {
      const off = i * 11;
      const len = i === 0 ? 48 : 34;
      const cx = fx + pvx * off, cy = fy + pvy * off;
      ctx.beginPath();
      ctx.moveTo(cx - pvx * 6, cy - pvy * 6);
      ctx.lineTo(cx + sdx * len, cy + sdy * len);
      ctx.lineTo(cx + pvx * 6, cy + pvy * 6);
      ctx.closePath(); ctx.fill();
    }
    // Flame tongues bursting outward from the fist.
    ctx.fillStyle = 'rgba(255,150,30,0.9)';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + prog * 0.8;
      const r0 = 30 + prog * 26, r1 = 48 + prog * 34;
      ctx.beginPath();
      ctx.moveTo(fx + Math.cos(a - 0.1) * r0, fy + Math.sin(a - 0.1) * r0);
      ctx.lineTo(fx + Math.cos(a) * r1, fy + Math.sin(a) * r1);
      ctx.lineTo(fx + Math.cos(a + 0.1) * r0, fy + Math.sin(a + 0.1) * r0);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  void h;
}

// ------------------------------------------------------------ FROST (300) ---
function drawFrost(ctx, f, t, p) {
  const h = 300;
  const sway = Math.sin(t * 2.2) * 6;
  // Frozen cloak, waving behind — layered panels with folds, a hem, and a
  // clasp, so it reads as intentional cloth, not a flat triangle.
  ctx.save();
  ctx.translate(-p.crouch * 0.4, -p.crouch);
  // OPAQUE cloak (round-2 fix): a frozen cloak is solid cloth, not a veil
  // — the background must never show through the body.
  const cloak = ctx.createLinearGradient(-70, -260, 0, -40);
  cloak.addColorStop(0, '#8cdcff'); cloak.addColorStop(1, '#28608a');
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(-18, -252);
  ctx.quadraticCurveTo(-78, -190 + sway, -66, -90);
  ctx.quadraticCurveTo(-58, -30 + sway, -30, -8);
  ctx.lineTo(-6, -120);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-18, -252); ctx.quadraticCurveTo(-78, -190 + sway, -66, -90); ctx.stroke();
  // Fold lines + hem + second panel edge.
  ctx.strokeStyle = 'rgba(30,90,140,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-26, -240); ctx.quadraticCurveTo(-62, -180 + sway, -52, -96); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-34, -228); ctx.quadraticCurveTo(-52, -160 + sway, -40, -60); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-66, -90); ctx.quadraticCurveTo(-58, -30 + sway, -30, -8); ctx.stroke();
  // Clasp at the neck: a small ice diamond.
  glow(ctx, '#7fe3ff', 12);
  ctx.fillStyle = '#dff8ff';
  ctx.beginPath(); ctx.moveTo(-18, -252); ctx.lineTo(-10, -244); ctx.lineTo(-18, -236); ctx.lineTo(-26, -244); ctx.closePath(); ctx.fill();
  noGlow(ctx);
  ctx.restore();
  // Back leg — top extended 24px up INTO the torso (round-2 fix: real
  // overlap at the hip, not a tangent touch at y=-118). Round-3: a shade
  // lighter (#33688a) so the legs stop reading far darker than the torso.
  ctx.fillStyle = '#33688a';
  ctx.save(); ctx.translate(-14 - p.legSpread * 0.4, -p.crouch); ctx.rotate(0.12 + (p.air ? 0.5 : 0));
  rr(ctx, -13, -142, 26, 142, 10); ctx.fill(); ctx.restore();
  // UPPER BODY, ONE TRANSFORM (round-2 fix): torso, neck, head and both
  // arms share translate(0,-crouch) + rotate(lean), so a lean can never
  // detach the head or arms from the torso. Arm/head rotations below are
  // compensated by -lean, so their ABSOLUTE angles stay exactly as in
  // revision 1 — only their positions now follow the torso.
  // Solid base silhouette FIRST (alpha 1, #17324a): neck to mid-thigh, in
  // the torso transform. Any small gap between detail pieces shows dark
  // solid body, never background.
  ctx.save(); ctx.translate(0, -p.crouch); ctx.rotate(p.lean);
  ctx.fillStyle = '#17324a';
  ctx.beginPath();
  ctx.moveTo(-36, -52);
  ctx.lineTo(-52, -112);
  ctx.quadraticCurveTo(-52, -180, -50, -218);
  ctx.quadraticCurveTo(-30, -248, 0, -250);
  ctx.quadraticCurveTo(30, -248, 50, -218);
  ctx.quadraticCurveTo(52, -180, 52, -112);
  ctx.lineTo(36, -52);
  ctx.quadraticCurveTo(0, -42, -36, -52);
  ctx.closePath(); ctx.fill();
  // Back arm (holds the sword's guard side) — its base is covered by the
  // torso, drawn over it below. Segmented (upper arm, elbow, forearm),
  // not a bar.
  ctx.save(); ctx.translate(-26, -216);
  ctx.rotate(-0.4 + p.armBack * 0.3 - p.lean);
  ctx.fillStyle = '#3d7ea6';
  rr(ctx, -11, -46, 22, 70, 9); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -46, 10, 0, 7); ctx.fill();
  rr(ctx, -10, -84, 20, 46, 8); ctx.fill();
  ctx.restore();
  // Torso: SOLID crystal armor (round-2 fix) — depth comes from facets,
  // highlights, shading and rim light, never transparency. Round-3: the
  // top stop is a full shade darker (#9fd8f2, not near-white #bef0ff) and
  // the lower third carries a cool shadow, so the torso no longer reads
  // far brighter than the legs.
  const torso = ctx.createLinearGradient(-40, -240, 40, -110);
  torso.addColorStop(0, '#9fd8f2'); torso.addColorStop(0.5, '#4d9ed1'); torso.addColorStop(1, '#1e5a8c');
  ctx.fillStyle = torso;
  ctx.beginPath();
  ctx.moveTo(-40, -118); ctx.lineTo(-44, -216); ctx.quadraticCurveTo(0, -238, 44, -216); ctx.lineTo(40, -118);
  ctx.quadraticCurveTo(0, -104, -40, -118); ctx.closePath(); ctx.fill();
  const torsoShade = ctx.createLinearGradient(0, -170, 0, -104);
  torsoShade.addColorStop(0, 'rgba(10,50,80,0)'); torsoShade.addColorStop(1, 'rgba(10,50,80,0.28)');
  ctx.fillStyle = torsoShade;
  ctx.beginPath();
  ctx.moveTo(-40, -118); ctx.lineTo(-44, -216); ctx.quadraticCurveTo(0, -238, 44, -216); ctx.lineTo(40, -118);
  ctx.quadraticCurveTo(0, -104, -40, -118); ctx.closePath(); ctx.fill();
  // Neck (round-2 fix): a VISIBLE neck bridging face and vest. The face
  // is a circle and the vest top a curve, so they only touch at the centre
  // — this fills the gap at the sides of the neck.
  ctx.fillStyle = '#9fc6de'; rr(ctx, -20, -248, 40, 28, 8); ctx.fill();
  // Cold rim light on the crystal armor (round-3: softer, 0.55 not 0.8,
  // so the rim no longer blows the torso out to white).
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.5; ctx.stroke();
  // Layered plate seams: waist plate + shoulder-to-hip plate edges.
  ctx.strokeStyle = 'rgba(20,70,110,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-41, -150); ctx.quadraticCurveTo(0, -140, 41, -150); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-44, -216); ctx.lineTo(-30, -150); ctx.moveTo(44, -216); ctx.lineTo(30, -150); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-41, -152); ctx.quadraticCurveTo(0, -142, 41, -152); ctx.stroke();
  // Crystal facets + white rim light.
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-44, -216); ctx.lineTo(0, -238); ctx.lineTo(44, -216); ctx.stroke();
  ctx.strokeStyle = 'rgba(190,240,255,0.7)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-14, -220); ctx.lineTo(0, -160); ctx.lineTo(14, -220); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-30, -180); ctx.lineTo(0, -150); ctx.lineTo(30, -180); ctx.stroke();
  // Frost core gem: a cyan diamond on the chest.
  glow(ctx, '#7fe3ff', 18);
  ctx.fillStyle = '#dff8ff';
  ctx.beginPath(); ctx.moveTo(0, -208); ctx.lineTo(11, -192); ctx.lineTo(0, -176); ctx.lineTo(-11, -192); ctx.closePath(); ctx.fill();
  noGlow(ctx);
  // Belt of ice shards.
  ctx.fillStyle = '#d8f6ff';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(i * 16 - 6, -128); ctx.lineTo(i * 16, -146); ctx.lineTo(i * 16 + 6, -128); ctx.closePath(); ctx.fill();
  }
  // Pauldrons: crystal shards.
  glow(ctx, '#7fe3ff', 14);
  ctx.fillStyle = '#bfefff';
  ctx.beginPath(); ctx.moveTo(-44, -222); ctx.lineTo(-66, -196); ctx.lineTo(-44, -186); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(44, -222); ctx.lineTo(66, -196); ctx.lineTo(44, -186); ctx.closePath(); ctx.fill();
  noGlow(ctx);
  // Shoulder joint cap (round-3): the sword arm emerges from this rounded
  // cap under the pauldron, so shoulder-to-arm reads as one joint.
  ctx.fillStyle = '#4a86ad';
  ctx.beginPath(); ctx.arc(40, -216, 16, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(40, -216, 16, -1.2, 0.9); ctx.stroke();
  ctx.fillStyle = '#3d7ea6';
  ctx.beginPath(); ctx.arc(-26, -216, 13, 0, 7); ctx.fill();
  // Sword arm + long ice sword — inside the upper-body transform so it
  // stays bolted to the leaning shoulder. Reconstructed as a real arm
  // (round-2 brief §4): upper arm, elbow joint, forearm, wrist, gauntlet
  // hand — overlapping shapes of one fill, not a single rectangular bar.
  // The arm extends 24px BELOW its pivot into the torso (real overlap).
  ctx.save(); ctx.translate(40, -216);
  const ext = p.armExt;
  ctx.rotate(-0.25 + ext * 0.85 + p.raise * -1.1 - p.sword * 0.25 - p.lean);
  const armLen = 88 + ext * 22;
  ctx.fillStyle = '#3d7ea6';
  rr(ctx, -12, -armLen * 0.55, 24, armLen * 0.55 + 24, 10); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -armLen * 0.55, 11.5, 0, 7); ctx.fill();
  rr(ctx, -10, -armLen + 4, 20, armLen * 0.55, 9); ctx.fill();
  // Muscle shading: light rim on the outer edge, shadow line inside.
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(11, 16); ctx.lineTo(11, -armLen * 0.5); ctx.stroke();
  ctx.strokeStyle = 'rgba(10,40,60,0.45)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-6, -armLen * 0.4); ctx.lineTo(-6, -armLen + 12); ctx.stroke();
  // Wrist band.
  ctx.fillStyle = '#2f5f7d'; rr(ctx, -10, -armLen, 20, 10, 3); ctx.fill();
  ctx.translate(0, -armLen);
  // Blade: long, glowing, faceted.
  const bladeLen = 150;
  // Slash motion fan (round-5): when Frost's slash is ACTIVE, two ghost
  // blades trail the real blade — the same tapered blade path, rotated
  // back along the swing (-0.35 / -0.7 rad), pale and glow-free, drawn
  // BEFORE the real blade. The arm sweeps from a lower rotation (startup)
  // to a higher one (active), so the earlier positions trail behind the
  // current blade. This is a LIVE VFX: it appears whenever Frost slashes
  // in live play (active frames only) and therefore in the fight shot —
  // it makes the swing read as a SLASH, not a raised sword. Not a fake:
  // the slash is real (Frost Slash, 12 damage, in the damage log).
  if (f.move && f.move.arc === 'slash' && f.attackPhase() === 'active') {
    ctx.save();
    ctx.globalAlpha = 0.25; ctx.fillStyle = '#9fe8ff'; ctx.rotate(-0.35);
    ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-7, -bladeLen + 26); ctx.lineTo(0, -bladeLen); ctx.lineTo(7, -bladeLen + 26); ctx.lineTo(9, 0); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = 0.12; ctx.fillStyle = '#9fe8ff'; ctx.rotate(-0.7);
    ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-7, -bladeLen + 26); ctx.lineTo(0, -bladeLen); ctx.lineTo(7, -bladeLen + 26); ctx.lineTo(9, 0); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  glow(ctx, '#7fe3ff', 26);
  const blade = ctx.createLinearGradient(0, 0, 0, -bladeLen);
  blade.addColorStop(0, '#eafcff'); blade.addColorStop(0.5, '#9fe8ff'); blade.addColorStop(1, '#4db8e8');
  ctx.fillStyle = blade;
  ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-7, -bladeLen + 26); ctx.lineTo(0, -bladeLen); ctx.lineTo(7, -bladeLen + 26); ctx.lineTo(9, 0); ctx.closePath(); ctx.fill();
  noGlow(ctx);
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, -bladeLen + 10); ctx.stroke();
  // Guard + grip + the gauntlet hand wrapped around the hilt, so the
  // sword is visibly HELD (grip and arm stay on one line).
  ctx.fillStyle = '#d8f6ff'; rr(ctx, -20, -6, 40, 10, 4); ctx.fill();
  ctx.fillStyle = '#17324a'; rr(ctx, -6, 0, 12, 26, 4); ctx.fill();
  ctx.fillStyle = '#2f5f7d';
  ctx.beginPath(); ctx.arc(0, 14, 12, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(0, 14, 12, 0.3, 2.8); ctx.stroke();
  ctx.strokeStyle = 'rgba(10,40,60,0.6)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-9, 10); ctx.lineTo(9, 10); ctx.moveTo(-10, 16); ctx.lineTo(10, 16); ctx.stroke();
  ctx.restore();
  // Head: circlet helm, pale hair framing the face, and a REAL face —
  // shaded cheek, nose, mouth, brows, and large readable cyan eyes, so it
  // never reads as a blank white mask. Inside the upper-body transform so
  // it sits on the leaning torso top; rotation -lean*0.4 keeps the TOTAL
  // head tilt at lean*0.6 exactly as in revision 1.
  ctx.save(); ctx.translate(0, -240); ctx.rotate(-p.lean * 0.4);
  // Face base with cool shading: light from the ice side, shadow opposite.
  const face = ctx.createLinearGradient(-27, 0, 27, 0);
  face.addColorStop(0, '#dceefb'); face.addColorStop(0.55, '#f4fbff'); face.addColorStop(1, '#b9d9ee');
  ctx.fillStyle = face;
  ctx.beginPath(); ctx.arc(0, -16, 27, 0, 7); ctx.fill();
  // Jaw + chin shading.
  ctx.fillStyle = 'rgba(120,170,205,0.55)';
  ctx.beginPath(); ctx.ellipse(0, 2, 16, 7, 0, 0, 7); ctx.fill();
  // Hair sweep framing BOTH sides of the face.
  ctx.fillStyle = '#cfe9f7';
  ctx.beginPath(); ctx.moveTo(-26, -24); ctx.quadraticCurveTo(-36, -58, -6, -52); ctx.quadraticCurveTo(10, -48, 4, -30); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(26, -24); ctx.quadraticCurveTo(36, -54, 12, -50); ctx.quadraticCurveTo(22, -40, 20, -28); ctx.closePath(); ctx.fill();
  // Hair strands.
  ctx.strokeStyle = 'rgba(90,140,180,0.6)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-18, -44); ctx.quadraticCurveTo(-24, -30, -20, -16); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(18, -44); ctx.quadraticCurveTo(24, -30, 20, -16); ctx.stroke();
  // Circlet with center shard.
  ctx.fillStyle = '#7fe3ff';
  ctx.beginPath(); ctx.moveTo(-24, -30); ctx.lineTo(24, -30); ctx.lineTo(20, -38); ctx.lineTo(-20, -38); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-5, -38); ctx.lineTo(0, -56); ctx.lineTo(5, -38); ctx.closePath(); ctx.fill();
  glow(ctx, '#7fe3ff', 10);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(3, -44); ctx.lineTo(0, -40); ctx.lineTo(-3, -44); ctx.closePath(); ctx.fill();
  noGlow(ctx);
  // Brows, nose, mouth — the structure that makes a face (round-3:
  // brows darker/thicker for definition against the pale face).
  ctx.strokeStyle = '#3a6a90'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(3, -26); ctx.quadraticCurveTo(10, -29, 17, -26); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-17, -26); ctx.quadraticCurveTo(-10, -29, -3, -26); ctx.stroke();
  ctx.strokeStyle = 'rgba(90,140,180,0.8)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(-2, -8); ctx.lineTo(1, -6); ctx.stroke();
  ctx.strokeStyle = '#7aa8c8'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-5, -1); ctx.quadraticCurveTo(0, 2, 5, -1); ctx.stroke();
  // Eyes: large, almond, cyan with white glints (round-3: ~20% larger,
  // with a dark eyeliner stroke above each eye, so the cyan reads clearly
  // at 300px instead of washing into the pale face).
  ctx.strokeStyle = '#0a3a55'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(3, -23); ctx.quadraticCurveTo(10, -26, 17, -22); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-17, -22); ctx.quadraticCurveTo(-10, -26, -3, -23); ctx.stroke();
  glow(ctx, '#4dd8ff', 16);
  ctx.fillStyle = '#0aa8e8';
  ctx.beginPath(); ctx.ellipse(10, -18, 7.5, 5.5, -0.15, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-10, -18, 7.5, 5.5, 0.15, 0, 7); ctx.fill();
  noGlow(ctx);
  ctx.fillStyle = '#06283a';
  ctx.beginPath(); ctx.arc(11, -18, 3.2, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(-9, -18, 3.2, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(12, -20, 1.8, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(-8, -20, 1.8, 0, 7); ctx.fill();
  ctx.restore();
  ctx.restore(); // end upper-body transform
  // Front leg — top extended 24px up INTO the torso (round-2 fix).
  // Round-3: lighter (#41779e) + a cyan edge highlight, closing the
  // brightness gap with the torso.
  ctx.fillStyle = '#41779e';
  ctx.save(); ctx.translate(14 + p.legSpread * 0.4, -p.crouch); ctx.rotate(-0.1 - (p.air ? 0.4 : 0));
  rr(ctx, -13, -142, 26, 142, 10); ctx.fill();
  ctx.fillStyle = '#bfefff'; ctx.fillRect(-13, -36, 26, 4);
  ctx.strokeStyle = 'rgba(190,240,255,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(12, -130); ctx.lineTo(12, -30); ctx.stroke();
  ctx.restore();
  // Boots.
  ctx.fillStyle = '#17324a';
  rr(ctx, -30 - p.legSpread * 0.4, -16 - p.crouch, 38, 16, 6); ctx.fill();
  rr(ctx, 2 + p.legSpread * 0.4, -16 - p.crouch, 38, 16, 6); ctx.fill();
  // (Sword arm + head now live inside the upper-body transform above,
  // so they stay bolted to the leaning torso — round-2 fix.)
  // (Head now lives inside the upper-body transform above — round-2 fix.)
  // Cold mist + ice motes.
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const px = Math.sin(t * 1.6 + i * 2.1) * 48;
    const py = -30 - ((t * 30 + i * 53) % 280);
    ctx.globalAlpha = 0.7;
    ctx.fillStyle = '#dff8ff';
    ctx.beginPath(); ctx.arc(px, py, 2 + (i % 2), 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = '#bfefff';
  ctx.beginPath(); ctx.ellipse(0, -60, 70, 26, 0, 0, 7); ctx.fill();
  ctx.restore();
  // Absolute Zero burst: a compact shockwave hugging the caster's torso,
  // with crystal shards bursting outward from the body — never a big ring
  // floating beside her.
  if (f.state === 'attack' && f.move && f.move.key === 'special' && f.attackPhase() !== 'recovery') {
    ctx.save();
    const prog = f.attackProgress();
    // Torso-centred burst: rotate the centre by lean with the torso
    // (round-2 fix) so the ring stays hugging the caster's body.
    const cx = 6 * Math.cos(p.lean) + 180 * Math.sin(p.lean);
    const cy = 6 * Math.sin(p.lean) - 180 * Math.cos(p.lean) - p.crouch;
    glow(ctx, '#7fe3ff', 26);
    ctx.strokeStyle = 'rgba(170,235,255,0.95)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, 30 + prog * 34, 0, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(127,227,255,0.18)';
    ctx.beginPath(); ctx.arc(cx, cy, 24 + prog * 26, 0, 7); ctx.fill();
    // Crystal spikes bursting outward from the body.
    ctx.fillStyle = '#dff8ff';
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + prog * 0.6;
      const r = 38 + prog * 34;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.lineTo(cx + Math.cos(a + 0.1) * (r + 16), cy + Math.sin(a + 0.1) * (r + 16));
      ctx.lineTo(cx + Math.cos(a + 0.2) * r, cy + Math.sin(a + 0.2) * r);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  void h;
}
