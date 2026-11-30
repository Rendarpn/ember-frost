// EMBER & FROST — keyboard input. Two fighters, one keyboard.
// P1 Ember: A/D move, W jump, S block, F jab, G heavy, H special.
// P2 Frost: arrows move/jump/block, J jab, K heavy, L special.
// Also tracks the last pressed key per player for the input display panel.
const P1_MAP = {
  KeyA: 'left', KeyD: 'right', KeyW: 'jump', KeyS: 'block',
  KeyF: 'jab', KeyG: 'heavy', KeyH: 'special',
};
const P2_MAP = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'jump', ArrowDown: 'block',
  KeyJ: 'jab', KeyK: 'heavy', KeyL: 'special',
};
const LABEL = {
  left: '◀', right: '▶', jump: 'JUMP', block: 'BLOCK',
  jab: 'JAB', heavy: 'HEAVY', special: 'SPECIAL',
};

export class Input {
  constructor() {
    this.p1 = { left: false, right: false, jump: false, block: false, jab: false, heavy: false, special: false };
    this.p2 = { left: false, right: false, jump: false, block: false, jab: false, heavy: false, special: false };
    this.pressed1 = new Set(); // edge-triggered, consumed by the game loop
    this.pressed2 = new Set();
    this.last1 = '—';
    this.last2 = '—';
    this.anyKey = false;
    this._onDown = (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
      this.anyKey = true;
      const a = P1_MAP[e.code];
      if (a) {
        if (!e.repeat) { this.pressed1.add(a); this.last1 = LABEL[a]; }
        this.p1[a] = true;
      }
      const b = P2_MAP[e.code];
      if (b) {
        if (!e.repeat) { this.pressed2.add(b); this.last2 = LABEL[b]; }
        this.p2[b] = true;
      }
      if (e.code === 'Enter' || e.code === 'Space') this.pressed1.add('confirm');
    };
    this._onUp = (e) => {
      const a = P1_MAP[e.code];
      if (a) this.p1[a] = false;
      const b = P2_MAP[e.code];
      if (b) this.p2[b] = false;
    };
    window.addEventListener('keydown', this._onDown);
    window.addEventListener('keyup', this._onUp);
  }
  endFrame() { this.pressed1.clear(); this.pressed2.clear(); }
}
