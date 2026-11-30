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

// ---------------------------------------------------------------- stage ----
export function drawStage(ctx, game, t) {
  const stage = game.stage;
  // Sky: molten orange on Ember's side melting into frozen cyan on Frost's.
  const sky = ctx.createLinearGradient(0, 0, W, 0);
  sky.addColorStop(0, '#3a1408'); sky.addColorStop(0.32, '#7a2a10');
  sky.addColorStop(0.5, '#241a33'); sky.addColorStop(0.68, '#0e2f45');
  sky.addColorStop(1, '#0a2438');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, GROUND_Y + 4);
  // Two suns: a burning ember sun left, a pale ice moon right.
  ctx.save();
  glow(ctx, '#ff7a1a', 90);
  const sun = ctx.createRadialGradient(210, 150, 10, 210, 150, 90);
  sun.addColorStop(0, '#ffe9b0'); sun.addColorStop(0.35, '#ff9a2a'); sun.addColorStop(1, 'rgba(255,90,10,0)');
  ctx.fillStyle = sun; ctx.beginPath(); ctx.arc(210, 150, 90, 0, 7); ctx.fill();
  glow(ctx, '#9fe8ff', 70);
  const moon = ctx.createRadialGradient(1085, 130, 8, 1085, 130, 70);
  moon.addColorStop(0, '#ffffff'); moon.addColorStop(0.4, '#bfefff'); moon.addColorStop(1, 'rgba(120,200,255,0)');
  ctx.fillStyle = moon; ctx.beginPath(); ctx.arc(1085, 130, 70, 0, 7); ctx.fill();
  ctx.restore();

  // Far mountains, two layers — kept luminous so the midground never goes flat.
  drawRidge(ctx, 0.42, '#3a2350', 150, 260, 7, 0.9, t);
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
  // Volcano cone (left-mid) with glowing crater; ice peaks (right).
  ctx.save();
  ctx.fillStyle = '#3a1c26';
  ctx.beginPath(); ctx.moveTo(330, 470); ctx.lineTo(470, 250); ctx.lineTo(610, 470); ctx.closePath(); ctx.fill();
  // Snow cap + glowing crater + lava flow down the cone.
  glow(ctx, '#ff5a00', 34);
  ctx.fillStyle = '#ff7a1a';
  ctx.beginPath(); ctx.moveTo(448, 268); ctx.lineTo(492, 268); ctx.lineTo(478, 296); ctx.lineTo(462, 296); ctx.closePath(); ctx.fill();
  noGlow(ctx);
  ctx.fillStyle = '#e8ecf4';
  ctx.beginPath(); ctx.moveTo(470, 250); ctx.lineTo(492, 268); ctx.lineTo(478, 296); ctx.lineTo(462, 296); ctx.lineTo(448, 268); ctx.closePath(); ctx.fill();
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
    // Cracks / sparkle on the tile face.
    ctx.strokeStyle = edge; ctx.globalAlpha = 0.55; ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (type === TILE.LAVA) {
      const wob = Math.sin(t * 2 + i * 1.7) * 4;
      ctx.moveTo(x + 8, GROUND_Y + 14); ctx.lineTo(x + TILE_W / 2 + wob, GROUND_Y + 34); ctx.lineTo(x + TILE_W - 10, GROUND_Y + 20);
      ctx.moveTo(x + 14, GROUND_Y + 46); ctx.lineTo(x + TILE_W / 2, GROUND_Y + 60);
    } else if (type === TILE.ICE) {
      ctx.moveTo(x + 10, GROUND_Y + 18); ctx.lineTo(x + TILE_W - 12, GROUND_Y + 30);
      ctx.moveTo(x + 12, GROUND_Y + 44); ctx.lineTo(x + TILE_W - 8, GROUND_Y + 52);
    } else {
      ctx.moveTo(x + 12, GROUND_Y + 22); ctx.lineTo(x + TILE_W - 14, GROUND_Y + 40);
    }
    ctx.stroke(); ctx.globalAlpha = 1;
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
  // Floor front edge + ground shadow line.
  const edgeG = ctx.createLinearGradient(0, GROUND_Y + 72, 0, GROUND_Y + 132);
  edgeG.addColorStop(0, '#1a1210'); edgeG.addColorStop(1, '#05070d');
  ctx.fillStyle = edgeG; ctx.fillRect(60, GROUND_Y + 72, 1160, 60);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(60, GROUND_Y + 70, 1160, 4);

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
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * W;
    const y = H * baseY - Math.abs(Math.sin(i * 2.3 + seed)) * amp - Math.sin(i * 1.1 + seed) * 30;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, GROUND_Y); ctx.closePath(); ctx.fill();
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
  if (f.state === 'win') { p.raise = 1; p.lean = 0.05; }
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
  // Status auras: tight rim glow, not a giant oval.
  if (f.burn > 0) {
    ctx.save(); glow(ctx, '#ff6a00', 22);
    ctx.strokeStyle = 'rgba(255,140,30,0.85)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(0, -f.height / 2, f.halfW + 6, f.height * 0.30, 0, 0, 7); ctx.stroke();
    ctx.restore();
  }
  if (f.freeze > 0) {
    ctx.save(); glow(ctx, '#7fe3ff', 22);
    ctx.strokeStyle = 'rgba(160,230,255,0.9)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(0, -f.height / 2, f.halfW + 6, f.height * 0.30, 0, 0, 7); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// ------------------------------------------------------------ EMBER (335) ---
function drawEmber(ctx, f, t, p) {
  const h = 335;
  const flame = Math.sin(t * 9) * 6;
  // Back leg (dark greave).
  ctx.fillStyle = '#3a2115';
  ctx.save(); ctx.translate(-16 - p.legSpread * 0.4, -p.crouch); ctx.rotate(0.12 + (p.air ? 0.5 : 0));
  rr(ctx, -16, -128, 32, 128, 12); ctx.fill(); ctx.restore();
  // Back arm.
  ctx.save(); ctx.translate(-30, -238);
  ctx.rotate(-0.5 + p.armBack * 0.4 - p.armExt * 0.5);
  ctx.fillStyle = '#542a14'; rr(ctx, -14, -96, 28, 96, 12); ctx.fill();
  ctx.restore();
  // Torso: volcanic plate with glowing magma cracks.
  const torso = ctx.createLinearGradient(-46, -260, 46, -120);
  torso.addColorStop(0, '#6a3a1e'); torso.addColorStop(0.5, '#3f2010'); torso.addColorStop(1, '#2a150a');
  ctx.save(); ctx.translate(0, -p.crouch); ctx.rotate(p.lean);
  ctx.fillStyle = torso;
  ctx.beginPath();
  ctx.moveTo(-46, -128); ctx.lineTo(-52, -238); ctx.quadraticCurveTo(0, -262, 52, -238); ctx.lineTo(46, -128);
  ctx.quadraticCurveTo(0, -112, -46, -128); ctx.closePath(); ctx.fill();
  // Ember rim light on the torso edge.
  ctx.strokeStyle = 'rgba(255,150,50,0.75)'; ctx.lineWidth = 3; ctx.stroke();
  // Chest plate + belt.
  ctx.fillStyle = '#1c0e07'; rr(ctx, -40, -238, 80, 34, 8); ctx.fill();
  ctx.fillStyle = '#5a2c12'; rr(ctx, -44, -142, 88, 20, 8); ctx.fill();
  glow(ctx, '#ff8c1a', 16);
  ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-18, -232); ctx.lineTo(-6, -196); ctx.lineTo(-22, -168);
  ctx.moveTo(20, -226); ctx.lineTo(10, -190); ctx.lineTo(26, -160); ctx.stroke();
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
  ctx.restore();
  // Front leg.
  ctx.fillStyle = '#472818';
  ctx.save(); ctx.translate(16 + p.legSpread * 0.4, -p.crouch); ctx.rotate(-0.1 - (p.air ? 0.4 : 0));
  rr(ctx, -16, -128, 32, 128, 12); ctx.fill();
  ctx.fillStyle = '#ff8c1a'; ctx.fillRect(-16, -40, 32, 5);
  ctx.restore();
  // Boots.
  ctx.fillStyle = '#2e1a0c';
  rr(ctx, -34 - p.legSpread * 0.4, -18 - p.crouch, 44, 18, 7); ctx.fill();
  rr(ctx, 2 + p.legSpread * 0.4, -18 - p.crouch, 44, 18, 7); ctx.fill();
  // Front arm + giant flaming fist.
  ctx.save(); ctx.translate(44, -238 - p.crouch); ctx.rotate(p.armExt * 0.9 - 0.2 + p.raise * -1.2);
  const armLen = 96 + p.armExt * 34;
  ctx.fillStyle = '#542a14'; rr(ctx, -13, -armLen, 26, armLen, 11); ctx.fill();
  ctx.strokeStyle = 'rgba(255,150,50,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.translate(0, -armLen);
  // Fist: molten core + flame halo.
  glow(ctx, '#ff6a00', 30);
  const fist = ctx.createRadialGradient(0, 0, 4, 0, 0, 34);
  fist.addColorStop(0, '#ffe9b0'); fist.addColorStop(0.45, '#ff8c1a'); fist.addColorStop(1, 'rgba(200,30,0,0.9)');
  ctx.fillStyle = fist;
  ctx.beginPath(); ctx.arc(0, 0, 30 + flame * 0.4, 0, 7); ctx.fill();
  noGlow(ctx);
  ctx.fillStyle = '#ffcf4d';
  ctx.beginPath(); ctx.arc(6, -6, 12, 0, 7); ctx.fill();
  // Flame licks.
  ctx.fillStyle = 'rgba(255,150,30,0.85)';
  for (let i = 0; i < 3; i++) {
    const a = -0.9 + i * 0.9;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 26, Math.sin(a) * 26 - 6);
    ctx.quadraticCurveTo(Math.cos(a) * 44, Math.sin(a) * 44 - 26 - flame, Math.cos(a + 0.3) * 26, Math.sin(a + 0.3) * 26 - 6);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // Head: horned helm, glowing eyes.
  ctx.save(); ctx.translate(0, -262 - p.crouch); ctx.rotate(p.lean * 0.6);
  ctx.fillStyle = '#1c0e07';
  ctx.beginPath(); ctx.arc(0, -18, 30, 0, 7); ctx.fill();
  // Crest + horns.
  ctx.fillStyle = '#ff7a1a';
  ctx.beginPath(); ctx.moveTo(-8, -44); ctx.quadraticCurveTo(0, -72, 8, -44); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8d9b0';
  ctx.beginPath(); ctx.moveTo(-28, -34); ctx.quadraticCurveTo(-52, -52, -58, -30); ctx.quadraticCurveTo(-40, -30, -28, -22); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(28, -34); ctx.quadraticCurveTo(52, -52, 58, -30); ctx.quadraticCurveTo(40, -30, 28, -22); ctx.closePath(); ctx.fill();
  // Face slit + glowing eyes.
  ctx.fillStyle = '#0a0503'; rr(ctx, -22, -30, 44, 22, 6); ctx.fill();
  glow(ctx, '#ffb347', 14);
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath(); ctx.moveTo(2, -22); ctx.lineTo(18, -22); ctx.lineTo(10, -14); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-18, -22); ctx.lineTo(-2, -22); ctx.lineTo(-10, -14); ctx.closePath(); ctx.fill();
  noGlow(ctx);
  ctx.restore();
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
  // Special burst ring (Inferno Burst active frames): compact, at the fist.
  if (f.state === 'attack' && f.move && f.move.key === 'special' && f.attackPhase() !== 'recovery') {
    ctx.save();
    const prog = f.attackProgress();
    glow(ctx, '#ff6a00', 30);
    ctx.strokeStyle = 'rgba(255,160,40,0.9)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(90, -260, 40 + prog * 55, 0, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(255,120,20,0.10)';
    ctx.beginPath(); ctx.arc(90, -260, 33 + prog * 48, 0, 7); ctx.fill();
    ctx.restore();
  }
  void h;
}

// ------------------------------------------------------------ FROST (300) ---
function drawFrost(ctx, f, t, p) {
  const h = 300;
  const sway = Math.sin(t * 2.2) * 6;
  // Frozen cloak, waving behind.
  ctx.save();
  ctx.translate(-p.crouch * 0.4, -p.crouch);
  const cloak = ctx.createLinearGradient(-70, -260, 0, -40);
  cloak.addColorStop(0, 'rgba(140,220,255,0.75)'); cloak.addColorStop(1, 'rgba(40,110,160,0.55)');
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(-18, -252);
  ctx.quadraticCurveTo(-78, -190 + sway, -66, -90);
  ctx.quadraticCurveTo(-58, -30 + sway, -30, -8);
  ctx.lineTo(-6, -120);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-18, -252); ctx.quadraticCurveTo(-78, -190 + sway, -66, -90); ctx.stroke();
  ctx.restore();
  // Back leg.
  ctx.fillStyle = '#274b63';
  ctx.save(); ctx.translate(-14 - p.legSpread * 0.4, -p.crouch); ctx.rotate(0.12 + (p.air ? 0.5 : 0));
  rr(ctx, -13, -118, 26, 118, 10); ctx.fill(); ctx.restore();
  // Back arm (holds the sword's guard side).
  ctx.save(); ctx.translate(-26, -216);
  ctx.rotate(-0.4 + p.armBack * 0.3);
  ctx.fillStyle = '#3d7ea6'; rr(ctx, -11, -84, 22, 84, 9); ctx.fill();
  ctx.restore();
  // Torso: translucent crystal armor.
  ctx.save(); ctx.translate(0, -p.crouch); ctx.rotate(p.lean);
  const torso = ctx.createLinearGradient(-40, -240, 40, -110);
  torso.addColorStop(0, 'rgba(190,240,255,0.95)'); torso.addColorStop(0.5, 'rgba(90,180,225,0.9)'); torso.addColorStop(1, 'rgba(30,90,140,0.95)');
  ctx.fillStyle = torso;
  ctx.beginPath();
  ctx.moveTo(-40, -118); ctx.lineTo(-44, -216); ctx.quadraticCurveTo(0, -238, 44, -216); ctx.lineTo(40, -118);
  ctx.quadraticCurveTo(0, -104, -40, -118); ctx.closePath(); ctx.fill();
  // Cold rim light on the crystal armor.
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.5; ctx.stroke();
  // Crystal facets + white rim light.
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.5;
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
  ctx.restore();
  // Front leg.
  ctx.fillStyle = '#2f5f7d';
  ctx.save(); ctx.translate(14 + p.legSpread * 0.4, -p.crouch); ctx.rotate(-0.1 - (p.air ? 0.4 : 0));
  rr(ctx, -13, -118, 26, 118, 10); ctx.fill();
  ctx.fillStyle = '#bfefff'; ctx.fillRect(-13, -36, 26, 4);
  ctx.restore();
  // Boots.
  ctx.fillStyle = '#17324a';
  rr(ctx, -30 - p.legSpread * 0.4, -16 - p.crouch, 38, 16, 6); ctx.fill();
  rr(ctx, 2 + p.legSpread * 0.4, -16 - p.crouch, 38, 16, 6); ctx.fill();
  // Sword arm + long ice sword.
  ctx.save(); ctx.translate(40, -216 - p.crouch);
  const ext = p.armExt;
  ctx.rotate(-0.25 + ext * 0.85 + p.raise * -1.1 - p.sword * 0.25);
  ctx.fillStyle = '#3d7ea6'; rr(ctx, -11, -88 - ext * 22, 22, 88 + ext * 22, 9); ctx.fill();
  ctx.translate(0, -88 - ext * 22);
  // Blade: long, glowing, faceted.
  const bladeLen = 150;
  glow(ctx, '#7fe3ff', 26);
  const blade = ctx.createLinearGradient(0, 0, 0, -bladeLen);
  blade.addColorStop(0, '#eafcff'); blade.addColorStop(0.5, '#9fe8ff'); blade.addColorStop(1, '#4db8e8');
  ctx.fillStyle = blade;
  ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-7, -bladeLen + 26); ctx.lineTo(0, -bladeLen); ctx.lineTo(7, -bladeLen + 26); ctx.lineTo(9, 0); ctx.closePath(); ctx.fill();
  noGlow(ctx);
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, -bladeLen + 10); ctx.stroke();
  // Guard + grip.
  ctx.fillStyle = '#d8f6ff'; rr(ctx, -20, -6, 40, 10, 4); ctx.fill();
  ctx.fillStyle = '#17324a'; rr(ctx, -6, 0, 12, 26, 4); ctx.fill();
  ctx.restore();
  // Head: circlet helm, glowing cyan eyes, pale hair.
  ctx.save(); ctx.translate(0, -240 - p.crouch); ctx.rotate(p.lean * 0.6);
  ctx.fillStyle = '#e8f6ff';
  ctx.beginPath(); ctx.arc(0, -16, 27, 0, 7); ctx.fill();
  // Hair sweep.
  ctx.fillStyle = '#cfe9f7';
  ctx.beginPath(); ctx.moveTo(-26, -24); ctx.quadraticCurveTo(-34, -58, -6, -52); ctx.quadraticCurveTo(10, -48, 4, -30); ctx.closePath(); ctx.fill();
  // Circlet with center shard.
  ctx.fillStyle = '#7fe3ff';
  ctx.beginPath(); ctx.moveTo(-24, -30); ctx.lineTo(24, -30); ctx.lineTo(20, -38); ctx.lineTo(-20, -38); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-5, -38); ctx.lineTo(0, -56); ctx.lineTo(5, -38); ctx.closePath(); ctx.fill();
  // Eyes.
  glow(ctx, '#4dd8ff', 14);
  ctx.fillStyle = '#0af';
  ctx.beginPath(); ctx.moveTo(3, -18); ctx.lineTo(17, -18); ctx.lineTo(10, -11); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-17, -18); ctx.lineTo(-3, -18); ctx.lineTo(-10, -11); ctx.closePath(); ctx.fill();
  noGlow(ctx);
  ctx.restore();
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
  // Absolute Zero burst ring: compact, crystal spikes around the caster.
  if (f.state === 'attack' && f.move && f.move.key === 'special' && f.attackPhase() !== 'recovery') {
    ctx.save();
    const prog = f.attackProgress();
    glow(ctx, '#7fe3ff', 30);
    ctx.strokeStyle = 'rgba(160,230,255,0.95)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-40, -150, 44 + prog * 70, 0, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(127,227,255,0.16)';
    ctx.beginPath(); ctx.arc(-40, -150, 36 + prog * 62, 0, 7); ctx.fill();
    // Crystal spikes.
    ctx.fillStyle = '#dff8ff';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + prog;
      const r = 56 + prog * 70;
      ctx.beginPath();
      ctx.moveTo(-40 + Math.cos(a) * r, -150 + Math.sin(a) * r);
      ctx.lineTo(-40 + Math.cos(a + 0.12) * (r + 20), -150 + Math.sin(a + 0.12) * (r + 20));
      ctx.lineTo(-40 + Math.cos(a + 0.24) * r, -150 + Math.sin(a + 0.24) * r);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  void h;
}
