// EMBER & FROST — hitbox / hurtbox resolution. Every attack is tested here,
// frame by frame, against the opponent's live hurtbox: no canned hits.
export function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// Attack hitbox: starts at the attacker's leading edge, extends `range` px
// toward the direction the attacker faces, at torso height.
export function attackHitbox(attacker, move) {
  const facing = attacker.facing;
  const x = facing > 0 ? attacker.x + attacker.halfW - 6 : attacker.x - attacker.halfW - move.range + 6;
  const y = attacker.y - attacker.height * 0.78;
  return { x, y, w: move.range, h: attacker.height * 0.42 };
}

// Hurtbox: the fighter's body, slightly narrower than the drawn silhouette.
export function hurtbox(f) {
  return { x: f.x - f.halfW, y: f.y - f.height, w: f.halfW * 2, h: f.height };
}

export function clampToArena(x, halfW) {
  return Math.max(95 + halfW, Math.min(1185 - halfW, x));
}
