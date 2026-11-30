// EMBER & FROST — the move table. Frame data here IS the combat data:
// fighter.js reads startup/active/recovery/range/damage from these objects,
// and render.js prints the same objects in the move-list panel, so the
// displayed frame data can never disagree with what the fight does.
// Times are frames at 60fps; hitstop is milliseconds; knockback is px/frame.
export const MOVES = {
  ember: {
    jab: {
      key: 'jab', name: 'Flame Jab', element: 'FIRE', damage: 8, range: 120,
      startup: 6, active: 4, recovery: 10, hitstop: 60, knockback: 3,
      status: null, special: false, reach: 120, arc: 'punch',
    },
    heavy: {
      key: 'heavy', name: 'Magma Breaker', element: 'FIRE', damage: 18, range: 150,
      startup: 14, active: 5, recovery: 22, hitstop: 110, knockback: 8,
      status: 'burn', special: false, reach: 150, arc: 'slam',
    },
    special: {
      key: 'special', name: 'Inferno Burst', element: 'FIRE', damage: 14, range: 220,
      startup: 18, active: 6, recovery: 28, hitstop: 140, knockback: 10,
      status: 'burn', special: true, reach: 220, arc: 'burst',
      converts: 'ice', convertRadius: 3, // ice tiles -> lava around the caster
    },
  },
  frost: {
    jab: {
      key: 'jab', name: 'Frost Slash', element: 'ICE', damage: 12, range: 140,
      startup: 5, active: 4, recovery: 9, hitstop: 60, knockback: 3,
      status: null, special: false, reach: 140, arc: 'slash',
    },
    heavy: {
      key: 'heavy', name: 'Glacier Pierce', element: 'ICE', damage: 16, range: 200,
      startup: 12, active: 5, recovery: 20, hitstop: 110, knockback: 7,
      status: 'freeze', special: false, reach: 200, arc: 'thrust',
    },
    special: {
      key: 'special', name: 'Absolute Zero', element: 'ICE', damage: 12, range: 240,
      startup: 18, active: 6, recovery: 26, hitstop: 140, knockback: 9,
      status: 'freeze', special: true, reach: 240, arc: 'burst',
      converts: 'lava', convertRadius: 3, // lava tiles -> ice around the caster
    },
  },
};

export function moveListFor(id) {
  return [MOVES[id].jab, MOVES[id].heavy, MOVES[id].special];
}
