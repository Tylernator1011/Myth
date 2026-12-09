'use strict';
// ============================================================
//  Engine: Grundwerte, Eingabe, Farben, Voxel-Zeichnen, Effekte
// ============================================================

const VW = 384, VH = 216;      // interne Pixel-Auflösung
const BUFFER = 9;              // Eingabepuffer in Frames (für flüssige Kombos)

const G = {
  frame: 0, hitstop: 0, shake: 0, started: false,
  mode: 'title',            // title | play | menu (Menü offen, Spiel steht) | map (Karte)
  wave: 0, waveT: 0, kills: 0,
  traits: [],
  hasTrait(t) { return this.traits.includes(t); },
  cam: { x: 0, y: 0 },
  msg: null, cutscene: false, onDeath: null,
  settings: { shake: true, hints: true, nums: true, full: true },
  enemies: [], effects: [], player: null,
};
// Spielereignisse (Tutorial hört zu): 'atk:upper', 'dash', 'throw', 'slam' …
let gameEvent = () => {};

// ---------- Eingabe (Tastatur + Gamepad), Tasten frei belegbar ----------
const DEFAULT_KEYS = {
  left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'],
  up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'],
  jump: ['Space'], light: ['KeyJ', 'Mouse0'], heavy: ['KeyK', 'Mouse2'], grab: ['KeyL'],
  dash: ['ShiftLeft', 'ShiftRight'], parry: ['KeyQ', 'Mouse3'], interact: ['KeyE'],
  skill1: ['Digit1'], skill2: ['Digit2'], skill3: ['Digit3'], skill4: ['Digit4'], skill5: ['Digit5'], map: ['KeyM', 'Tab'],
  gourd: ['KeyR'], spirit: ['KeyV'],
};
const ACTION_NAMES = {
  left: 'Links', right: 'Rechts', up: 'Hoch / Zielen', down: 'Runter', jump: 'Springen',
  light: 'Schlag', heavy: 'Schwerer Schlag', grab: 'Packen / Werfen', dash: 'Dash', parry: 'Parieren',
  interact: 'Benutzen', skill1: 'Technik 1', skill2: 'Technik 2', skill3: 'Technik 3', skill4: 'Technik 4', skill5: 'Technik 5', map: 'Karte',
  gourd: 'Kürbis trinken', spirit: 'Geist',
};
const KEYMAP = { pause: ['Escape'] };
const ACTION_OF = {};
function setKeymap(map) {
  // alte Standard-Belegung der Techniken (U / I / O) wird auf 1 / 2 / 3 umgestellt
  const OLD = { skill1: 'KeyU', skill2: 'KeyI', skill3: 'KeyO' };
  for (const a in DEFAULT_KEYS) {
    const own = map && Array.isArray(map[a]) && !(OLD[a] && map[a].length === 1 && map[a][0] === OLD[a]);
    KEYMAP[a] = (own ? map[a] : DEFAULT_KEYS[a]).slice();
  }
  for (const k in ACTION_OF) delete ACTION_OF[k];
  for (const a in KEYMAP) for (const k of KEYMAP[a]) ACTION_OF[k] = a;
}
setKeymap(null);
// Lesbarer Tastenname für Hinweise ("KeyJ" -> "J")
function keyLabel(code) {
  if (!code) return '-';
  const special = { Space: 'LEERTASTE', ShiftLeft: 'SHIFT', ShiftRight: 'SHIFT R', ControlLeft: 'STRG', ControlRight: 'STRG R',
    AltLeft: 'ALT', Enter: 'ENTER', Tab: 'TAB', Backspace: 'RUECK', ArrowLeft: 'PFEIL L', ArrowRight: 'PFEIL R',
    ArrowUp: 'PFEIL HOCH', ArrowDown: 'PFEIL RUNTER', CapsLock: 'FESTSTELL',
    Mouse0: 'MAUS L', Mouse1: 'MAUS MITTE', Mouse2: 'MAUS R', Mouse3: 'MAUS 4', Mouse4: 'MAUS 5',
    WheelUp: 'RAD HOCH', WheelDown: 'RAD RUNTER' };
  if (special[code]) return special[code];
  return code.replace(/^Key/, '').replace(/^Digit/, '').replace(/^Numpad/, 'NUM ').toUpperCase();
}
const actionKey = a => keyLabel(KEYMAP[a] && KEYMAP[a][0]);

const Input = {
  down: Object.create(null), buf: Object.create(null), pad: {}, padPrev: {}, any: false, block: false,
  init() {
    addEventListener('keydown', e => {
      if (e.target && e.target.closest && e.target.closest('input,textarea,select,.ui')) return;
      const a = ACTION_OF[e.code];
      if (!a) return;
      e.preventDefault();
      if (!this.down[e.code]) { this.buf[a] = BUFFER; this.any = true; }
      this.down[e.code] = true;
    });
    addEventListener('keyup', e => { this.down[e.code] = false; });
    addEventListener('blur', () => { this.down = Object.create(null); });
    // Maustasten (Mouse0 = links, 1 = Mitte, 2 = rechts, 3/4 = Seitentasten) und Mausrad
    const inGame = e => !(e.target && e.target.closest && e.target.closest('.ui'));
    addEventListener('mousedown', e => {
      if (!inGame(e)) return;
      const code = 'Mouse' + e.button, a = ACTION_OF[code];
      if (e.button !== 0) e.preventDefault();          // kein Auto-Scrollen mit der Mitte
      if (!a) return;
      if (!this.down[code]) { this.buf[a] = BUFFER; this.any = true; }
      this.down[code] = true;
    });
    addEventListener('mouseup', e => {
      this.down['Mouse' + e.button] = false;
      if (e.button === 3 || e.button === 4) e.preventDefault();   // Seitentasten: nicht im Browser zurück/vor blättern
    });
    addEventListener('contextmenu', e => { if (inGame(e)) e.preventDefault(); });
    addEventListener('auxclick', e => { if (inGame(e)) e.preventDefault(); });
    let wheelT = 0;
    addEventListener('wheel', e => {
      if (!inGame(e) || !e.deltaY) return;
      const a = ACTION_OF[e.deltaY < 0 ? 'WheelUp' : 'WheelDown'];
      if (!a) return;
      e.preventDefault();
      const now = performance.now();
      if (now - wheelT > 120) { this.buf[a] = BUFFER; this.any = true; wheelT = now; }   // ein Rad-"Klick" = ein Druck
    }, { passive: false });
  },
  clear() { this.down = Object.create(null); this.buf = Object.create(null); },
  held(a) { return !this.block && (KEYMAP[a].some(k => this.down[k]) || !!this.pad[a]); },
  peek(a) { return !this.block && this.buf[a] > 0; },
  take(a) { if (!this.block && this.buf[a] > 0) { this.buf[a] = 0; return true; } return false; },
  poll() {
    let gp = null;
    try { gp = navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) : null; } catch (e) { gp = null; }
    const p = {};
    if (gp) {
      const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
      const b = i => !!(gp.buttons[i] && gp.buttons[i].pressed);
      p.left = ax < -0.4 || b(14); p.right = ax > 0.4 || b(15);
      p.up = ay < -0.5 || b(12); p.down = ay > 0.5 || b(13);
      p.jump = b(0); p.grab = b(1); p.light = b(2); p.heavy = b(3);
      p.dash = b(7);                                   // RT
      p.parry = b(6);                                   // LT
      p.skill1 = b(4); p.skill2 = b(5); p.skill3 = b(10); p.skill4 = b(11);   // LB, RB, linker / rechter Stick drücken
      p.pause = b(9);                                   // Start
      p.map = b(8);                                     // Select / Back
      p.interact = b(12);                               // Steuerkreuz hoch
    }
    for (const a in p) if (p[a] && !this.padPrev[a]) { this.buf[a] = BUFFER; this.any = true; }
    this.padPrev = p; this.pad = p;
  },
  decay() { for (const a in this.buf) if (this.buf[a] > 0) this.buf[a]--; this.any = false; },
};

// ---------- Hilfen ----------
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const overlap = (ax, ay, aw, ah, bx, by, bw, bh) => ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
function rng(seed) {
  return function () {
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const _shade = new Map();
function shade(hex, f) {
  const k = hex + f;
  let v = _shade.get(k);
  if (v) return v;
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = n >> 8 & 255, b = n & 255;
  if (f > 0) { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
  else { r *= 1 + f; g *= 1 + f; b *= 1 + f; }
  v = `rgb(${r | 0},${g | 0},${b | 0})`;
  _shade.set(k, v);
  return v;
}

// Ein "Voxel-Block": Vorderseite + helle Oberseite + dunkle Seite (Tiefe d)
function vbox(ctx, x, y, w, h, col, d = 2) {
  x = Math.round(x); y = Math.round(y);
  if (w <= 0 || h <= 0) return;
  if (d > 0) {
    ctx.fillStyle = shade(col, -0.4);
    for (let i = d; i > 0; i--) ctx.fillRect(x + i, y - i, w, h);
    ctx.fillStyle = shade(col, 0.3);
    for (let i = d; i > 0; i--) ctx.fillRect(x + i, y - i, w, 1);
  }
  ctx.fillStyle = col;
  ctx.fillRect(x, y, w, h);
  if (h > 2) { ctx.fillStyle = shade(col, -0.15); ctx.fillRect(x, y + h - 1, w, 1); }
}

// Die Pixel-Schrift hat keine Umlaute: ä -> ae usw.
const ASC = { 'ä': 'ae', 'ö': 'oe', 'ü': 'ue', 'Ä': 'AE', 'Ö': 'OE', 'Ü': 'UE', 'ß': 'ss', 'ō': 'o', 'Ō': 'O', '–': '-', '…': '...', '„': '"', '“': '"' };
const asc = s => String(s).replace(/[äöüÄÖÜßōŌ–…„“]/g, c => ASC[c]);
function pixelText(ctx, text, x, y, col, align = 'left', size = 8) {
  text = asc(text);
  ctx.font = `${size}px "Press Start 2P", monospace`;
  ctx.textAlign = align; ctx.textBaseline = 'top';
  x = Math.round(x); y = Math.round(y);
  ctx.fillStyle = '#1a0f24';
  ctx.fillText(text, x + 1, y + 1); ctx.fillText(text, x - 1, y);
  ctx.fillText(text, x + 1, y); ctx.fillText(text, x, y - 1);
  ctx.fillStyle = col;
  ctx.fillText(text, x, y);
}

// ---------- Partikel & Schadenszahlen ----------
const FX = {
  parts: [], nums: [],
  burst(x, y, cols, n, spd = 2, size = 2, life = 28, g = 0.16) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = spd * (0.4 + Math.random());
      this.parts.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - spd * 0.5,
        col: cols[i % cols.length], s: size, life: life * (0.6 + Math.random() * 0.6), g,
      });
    }
  },
  dust(x, y, n = 5) { this.burst(x, y - 1, ['#c9b49a', '#a8937a'], n, 1, 2, 18, 0.02); },
  num(x, y, text, col = '#fff') { this.nums.push({ x, y, text: String(text), col, life: 42 }); },
  update() {
    for (const p of this.parts) {
      p.vy += p.g; p.x += p.vx; p.y += p.vy; p.vx *= 0.96;
      if (LEVEL.grid ? solidAt(p.x, p.y) : p.y > LEVEL.ground) { p.y = LEVEL.grid ? p.y - p.vy : LEVEL.ground; p.vy *= -0.35; p.vx *= 0.6; }
      p.life--;
    }
    this.parts = this.parts.filter(p => p.life > 0);
    for (const n of this.nums) { n.y -= n.life > 30 ? 1 : 0.2; n.life--; }
    this.nums = this.nums.filter(n => n.life > 0);
  },
  draw(ctx) {
    for (const p of this.parts) {
      if (p.s >= 2) vbox(ctx, p.x, p.y, p.s, p.s, p.col, 1);
      else { ctx.fillStyle = p.col; ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); }
    }
    if (G.settings.nums) for (const n of this.nums) pixelText(ctx, n.text, n.x, n.y, n.col, 'center');
  },
};
