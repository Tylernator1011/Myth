'use strict';
// ============================================================
//  Questline "Der Stein vom Blumenfruchtberg", Teil 4: Ruyi Jingu Bang
//    Dschungelhöhle unter dem Affenwald -> Säulenkammer mit Ruyi Jingu Bang
//    Die Säule reagiert nur auf die Rüstung des Affenkönigs. Buddha schickt
//    dich nach den vier Seelenrelikten des Stabs:
//      Feueraugen   - Laozis Ofen der acht Trigramme (über dem Wolkenfels)
//      Steinleib    - Berggeist am Fünf-Elemente-Berg (links vom Ende der Welt)
//      Meereskraft  - die Meeresgarde von Ao Guang (Kristallpalast)
//      Stirnreif    - die Knochendämonin auf dem Weißknochengrat (über dem Gao-Hof)
// ============================================================

// ---------- Themen ----------
THEMES.junglecave = Object.assign({}, THEMES.cave, { body: '#24301e', body2: '#1e2a19', top: '#3a7a3a', hi: '#6ac04a', plat: '#5a4a2a', trim: '#1a2414', parts: 'leaves',
  far: ['#0e1a10', '#142416'], mid: '#0a140c' });
THEMES.furnace = Object.assign({}, THEMES.hell, { indoor: true, body: '#4a2a1a', body2: '#3e2416', top: '#c8902a', hi: '#ffd36b', plat: '#8a5a2a', trim: '#c8902a', parts: 'embers' });
THEMES.bonecrest = Object.assign({}, THEMES.mist, { body: '#4a4650', body2: '#42404a', top: '#c8c0b0', hi: '#f0ece4', plat: '#8a8278', parts: 'dust',
  sky: ['#141018', '#1a141e', '#201824', '#261c2a', '#2c2030', '#342636', '#3c2c3c', '#463442', '#503c48'], far: ['#2a2230', '#3a3040'], mid: '#18121c' });

// ---------- Gebiete ----------
Object.assign(ROOMS, {
  // unter dem Affenwald: feucht, dunkel, Ranken
  dschungelhoehle: { name: 'Dschungelhöhle', realm: 'mensch', theme: 'junglecave', cols: 96, rows: 14, map: [25, -1, 4, 1],
    solid: [[0, 0, 4, 2], [8, 0, 88, 2], [0, 12, 20, 2], [26, 12, 22, 2], [54, 12, 30, 2], [84, 9, 12, 5], [36, 2, 3, 3], [70, 2, 4, 2]],
    plat: [[3, 5, 6], [12, 8, 6], [20, 9, 6], [30, 8, 5], [46, 8, 8], [60, 7, 6], [74, 8, 6]],
    haz: [[20, 13, 6, 1], [48, 13, 6, 1]],
    ene: [['affe', 14, 12], ['affenkrieger', 32, 12], ['onibi', 40, 6], ['affe', 58, 12], ['onibi', 66, 5], ['affenkrieger', 78, 12], ['affe', 90, 9]],
    exits: [{ s: 'U', a: 4, b: 7, to: 'affenwald' }, { s: 'R', a: 6, b: 8, to: 'saeulenkammer' }],
    deco: [['ghostlamp', 28, 12], ['ghostlamp', 62, 12]] },
  saeulenkammer: { name: 'Säulenkammer', realm: 'mensch', theme: 'junglecave', cols: 72, rows: 14, map: [29, -1, 3, 1],
    solid: [[0, 12, 72, 2], [0, 0, 72, 2]],
    plat: [[18, 8, 6], [56, 8, 6]],
    shrine: [8, 12],
    exits: [{ s: 'L', a: 9, b: 11, to: 'dschungelhoehle' }] },
  // Laozis Palast über den Wolken
  tushita: { name: 'Tushita-Palast', realm: 'mensch', theme: 'heaven', cols: 72, rows: 14, map: [35, -4, 3, 1],
    solid: [[0, 12, 10, 2], [14, 12, 58, 2]],
    plat: [[8, 8, 8], [40, 8, 6]],
    shrine: [20, 12],
    exits: [{ s: 'D', a: 10, b: 13, to: 'wolkenfels' }, { s: 'R', a: 9, b: 11, to: 'bagua' }],
    deco: [['lamp', 26, 12], ['lamp', 46, 12], ['peach', 4, 12]] },
  bagua: { name: 'Ofen der acht Trigramme', realm: 'mensch', theme: 'furnace', cols: 72, rows: 14, map: [38, -4, 3, 1],
    solid: [[0, 12, 72, 2], [0, 0, 72, 2]],
    plat: [[12, 8, 6], [31, 6, 10], [54, 8, 6]],
    exits: [{ s: 'L', a: 9, b: 11, to: 'tushita' }] },
  // die Hand, unter der der Affe fünfhundert Jahre lag
  fuenfberg: { name: 'Fünf-Elemente-Berg', realm: 'mensch', theme: 'endworld', cols: 72, rows: 14, map: [-20, 0, 3, 1],
    solid: [[0, 12, 72, 2]],
    plat: [[14, 8, 6], [33, 6, 6], [52, 8, 6]],
    exits: [{ s: 'R', a: 9, b: 11, to: 'weltende', bossLock: true }] },
  knochengrat: { name: 'Weißknochengrat', realm: 'mensch', theme: 'bonecrest', cols: 72, rows: 14, map: [9, -2, 3, 1],
    solid: [[0, 12, 6, 2], [10, 12, 62, 2], [64, 9, 8, 3]],
    plat: [[5, 8, 6], [24, 8, 6], [44, 7, 6]],
    exits: [{ s: 'D', a: 6, b: 9, to: 'gaohof', bossLock: true }],
    deco: [['bones', 18, 12], ['bones', 52, 12], ['ghostlamp', 36, 12]] },
});
ROOMS.wolkenfels.exits.push({ s: 'U', a: 50, b: 53, to: 'tushita', need: 'tushita' });
ROOMS.weltende.exits.push({ s: 'L', a: 9, b: 11, to: 'fuenfberg', need: 'fuenfberg' });
ROOMS.gaohof.exits.push({ s: 'U', a: 49, b: 52, to: 'knochengrat', need: 'knochengrat' });
ROOMS.gaohof.plat.push([46, 4, 6]);
for (const e of ROOMS.kristallpalast.exits) e.bossLock = true;          // während der Meeresgarde zu
Object.assign(KEYS, {
  jinguhoehle: { name: 'Das Brummen im Dschungel', sub: 'EIN WEG UNTER DEN AFFENWALD', col: '#6ac04a' },
  tushita: { name: 'Laozis Einladung', sub: 'DER WEG ÜBER DEN WOLKENFELS', col: '#ffd36b' },
  fuenfberg: { name: 'Buddhas Erinnerung', sub: 'DER WEG ZUM FÜNF-ELEMENTE-BERG', col: '#e8b43a' },
  knochengrat: { name: 'Bajies Warnung', sub: 'DER WEG ZUM WEISSKNOCHENGRAT', col: '#f0ece4' },
});

// ---------- Seelenrelikte (Questgegenstände) ----------
Object.assign(MATERIALS, {
  seele_augen: { name: 'Feueraugen', col: '#ffb347', k: '眼', from: 'Laozis Ofen' },
  seele_leib: { name: 'Steinleib', col: '#c9b9a6', k: '身', from: 'dem Berggeist der fünf Elemente' },
  seele_kraft: { name: 'Kraft der vier Meere', col: '#7af0ff', k: '力', from: 'Ao Guang' },
  seele_reif: { name: 'Goldener Stirnreif', col: '#ffd36b', k: '箍', from: 'der Knochendämonin' },
});
const SOUL_RELICS = ['seele_augen', 'seele_leib', 'seele_kraft', 'seele_reif'];
Object.assign(ENEMY_XP, { berggeist: 800, baigujing: 900 });

// ---------- Personen ----------
const LAOZI = 'Laozi', BUDDHA_VOICE = 'Buddhas Stimme';
NPC_NAMES.laozi = LAOZI;
const LAOZI_LOOK = { skin: '#e8c8a0', hair: '#f4f0e8', outfit: '#3a5a8a', accent: '#e8b43a', race: 'mensch', weapon: 'faust', armor: 'gewand' };
ROOM_NPCS.tushita = [{ id: 'laozi', name: LAOZI, look: LAOZI_LOOK, c: 32, r: 12, f: 1 }];
const PILLAR = { room: 'saeulenkammer', c: 40 };
const VENT_COLS = [6, 14, 22, 30, 38, 46, 54, 62];
const EYES_AT = { room: 'bagua', c: 36, r: 12 };
const BAIGU_LOOKS = [
  { name: '', race: 'mensch', skin: '#f2c9a0', hair: '#1d1a2b', outfit: '#e86a8a', accent: '#ffd36b', weapon: 'faust', armor: 'gewand' },
  { name: '', race: 'mensch', skin: '#e0b898', hair: '#d8d4cc', outfit: '#6a5a8a', accent: '#c8c0b0', weapon: 'faust', armor: 'gewand' },
  { name: '', race: 'mensch', skin: '#d8b090', hair: '#ece8e0', outfit: '#5a4a3a', accent: '#8a7a5a', weapon: 'bo', armor: 'gewand' },
];
const BAIGU_LINES = [
  ['Junge Frau', 'Ich bringe meinem Vater Reis und Wasser. Er arbeitet oben auf dem Feld. Willst du auch etwas?'],
  ['Alte Frau', 'Hast du meine Tochter gesehen? Sie wollte nur Reis bringen... Und dann kam ein Affe.'],
  ['Alter Mann', 'Meine Frau und meine Tochter sind fort. Ich bete für sie. Bleib doch einen Moment bei mir.'],
];

// ---------- Effekte ----------
// Feuersäule aus einer Ofenöffnung: erst glüht der Boden, dann schießt die Flamme hoch
class VentFire {
  constructor(x, gy, delay, h) { Object.assign(this, { x, gy, h: h || 62, t: -(delay || 0), done: false, hit: false }); }
  onParry() { this.hit = true; }
  update() {
    this.t++;
    if (this.t === 40) { G.shake = Math.max(G.shake, 2); FX.burst(this.x, this.gy - 4, ['#ff7a2a', '#ffd36b', '#ffffff'], 8, 2, 1, 14, -0.05); }
    if (this.t >= 40 && this.t < 66 && !this.hit) {
      const P = G.player;
      if (Math.abs(P.x - this.x) < 15 && P.y > this.gy - this.h && P.y - P.h < this.gy) { if (P.hurt(10, Math.sign(P.x - this.x) || 1, -4, this)) this.hit = true; }
    }
    if (this.t > 72) this.done = true;
  }
  draw(ctx) {
    if (this.t < 0) return;
    const x = Math.round(this.x), gy = this.gy;
    if (this.t < 40) {
      const k = this.t / 40;
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(255,120,40,${0.15 + k * 0.4})`; ctx.fillRect(x - 9, gy - 3, 18, 3);
      if ((this.t >> 2) % 2) { ctx.fillStyle = 'rgba(255,200,90,0.35)'; ctx.fillRect(x - 6, gy - 8 - k * 6, 12, 6); }
      ctx.globalCompositeOperation = 'source-over';
      return;
    }
    if (this.t >= 66) return;
    const grow = Math.min(1, (this.t - 40) / 5), h = Math.round(this.h * grow);
    for (let y = 0; y < h; y += 6) {
      const w = 20 - Math.floor(y / h * 8) + ((this.t + y) % 3);
      vbox(ctx, x - w / 2, gy - y - 6, w, 6, y < h * 0.4 ? '#ff7a2a' : y < h * 0.8 ? '#ffb347' : '#fff2b0', 0);
    }
    ctx.fillStyle = '#fff6d8'; ctx.fillRect(x - 2, gy - h, 4, h);
    if (this.t % 3 === 0) FX.burst(x, gy - h, ['#ffb347', '#fff2b0'], 1, 0.8, 1, 16, -0.05);
  }
}
// Wurzeln oder Knochen brechen aus dem Boden
class GroundSpike {
  constructor(x, gy, delay, cols) { Object.assign(this, { x, gy, cols: cols || ['#3a8a3a', '#6ac04a', '#a8e870'], t: -(delay || 0), done: false, hit: false }); }
  onParry() { this.hit = true; }
  update() {
    this.t++;
    if (this.t === 36) { G.shake = Math.max(G.shake, 3); FX.burst(this.x, this.gy - 2, [this.cols[0], '#c9b9a6'], 10, 2, 2, 18); }
    if (this.t >= 36 && this.t < 54 && !this.hit) {
      const P = G.player;
      if (Math.abs(P.x - this.x) < 12 && P.y > this.gy - 40 && P.y - P.h < this.gy) { if (P.hurt(11, Math.sign(P.x - this.x) || 1, -5, this)) this.hit = true; }
    }
    if (this.t > 62) this.done = true;
  }
  draw(ctx) {
    if (this.t < 0) return;
    const x = Math.round(this.x), gy = this.gy, [a, b, c] = this.cols;
    if (this.t < 36) {
      ctx.fillStyle = a;
      for (let i = -2; i <= 2; i++) if ((this.t + i * 3) % 8 < 5) ctx.fillRect(x + i * 4, gy - 2, 2, 2);
      return;
    }
    const k = this.t < 40 ? (this.t - 35) / 5 : this.t > 54 ? Math.max(0, (62 - this.t) / 8) : 1;
    for (const [dx, h] of [[-8, 26], [-2, 40], [5, 32], [10, 20]]) {
      const hh = Math.round(h * k);
      vbox(ctx, x + dx - 2, gy - hh, 5, hh, b, 0);
      ctx.fillStyle = a; ctx.fillRect(x + dx - 2, gy - hh + 4, 1, Math.max(0, hh - 4));
      ctx.fillStyle = c; ctx.fillRect(x + dx, gy - hh, 1, 2);
    }
  }
}
// Schädel, der dem Spieler ein wenig folgt
class SkullShot extends EnemyShot {
  update() {
    if (!this.friendly && this.t < 70) {
      const P = G.player, a = Math.atan2(P.y - 18 - this.y, P.x - this.x), s = Math.hypot(this.vx, this.vy);
      this.vx += (Math.cos(a) * s - this.vx) * 0.04; this.vy += (Math.sin(a) * s - this.vy) * 0.04;
    }
    super.update();
  }
  draw(ctx) {
    const x = Math.round(this.x), y = Math.round(this.y), c = this.friendly ? '#ffd36b' : '#f0ece4';
    vbox(ctx, x - 4, y - 4, 8, 7, c, 1);
    ctx.fillStyle = '#2a1a2a'; ctx.fillRect(x - 3, y - 2, 2, 2); ctx.fillRect(x + 1, y - 2, 2, 2); ctx.fillRect(x - 1, y + 2, 1, 1); ctx.fillRect(x + 1, y + 2, 1, 1);
    if (this.t % 4 === 0) FX.burst(x - Math.sign(this.vx) * 4, y, ['#c8c0b0', '#8a2a4a'], 1, 0.3, 1, 12, 0);
  }
}

// ============================================================
//  Berggeist der fünf Elemente: ein Steinriese mit fünf Edelsteinen.
//  Jeder Angriff gehört zu einem Element (Metall, Holz, Wasser, Feuer, Erde),
//  danach leuchtet der nächste Stein. Phase 2: zwei Elemente hintereinander.
// ============================================================
const WUXING = [
  { id: 'metall', name: 'METALL', col: '#e8eef8', rgb: '230,240,255' },
  { id: 'holz', name: 'HOLZ', col: '#6ac04a', rgb: '110,200,80' },
  { id: 'wasser', name: 'WASSER', col: '#4a9aff', rgb: '80,150,255' },
  { id: 'feuer', name: 'FEUER', col: '#ff7a2a', rgb: '255,130,50' },
  { id: 'erde', name: 'ERDE', col: '#e8b43a', rgb: '240,190,70' },
];
function drawBerggeist(ctx, x, y, f, o) {
  const W = o.white, c = col => W || col, t = o.t || 0;
  const S1 = c('#8a8278'), S2 = c('#6a645c'), S3 = c('#a8a094'), MOSS = c('#4a7a3a');
  const gait = o.gait || 0, kneel = o.kneel, by = kneel ? 6 : 0, arm = o.arm || 0;
  // Beine
  for (const [dx, off] of [[-16, 0], [6, Math.PI]]) {
    const up = o.move ? Math.round(Math.max(0, Math.sin(gait + off)) * 3) : 0;
    boxF(ctx, x, y, f, dx, -18 - up + (kneel ? 4 : 0), 12, 18 + up - (kneel ? 4 : 0), S2, 2);
    boxF(ctx, x, y, f, dx - 1, -4 - up, 14, 4, S1, 1);
  }
  // Rumpf: ein grober Felsblock
  boxF(ctx, x, y, f, -24, -54 + by, 46, 38, S1, 4);
  boxF(ctx, x, y, f, -20, -58 + by, 36, 8, S3, 3);
  boxF(ctx, x, y, f, -24, -26 + by, 46, 6, S2, 2);
  boxF(ctx, x, y, f, -18, -60 + by, 14, 4, MOSS, 1); boxF(ctx, x, y, f, 2, -59 + by, 10, 3, MOSS, 1);
  // fünf Edelsteine im Kreis auf der Brust
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + i * Math.PI * 2 / 5, gx = Math.round(Math.cos(a) * 9), gy = Math.round(Math.sin(a) * 9);
    const on = i === o.el, E = WUXING[i];
    boxF(ctx, x, y, f, -3 + gx, -40 + gy + by, 6, 6, W || (on ? E.col : mixHex(E.col, -0.45)), 1);
    if (on && !W && (t >> 2) % 2) boxF(ctx, x, y, f, -2 + gx, -39 + gy + by, 2, 2, '#ffffff', 0);
  }
  // Risse, die in Phase 2 glühen
  if (o.rage && !W) { const E = WUXING[o.el]; ctx.fillStyle = E.col; for (const [dx, dy, h] of [[-14, -50, 12], [12, -46, 10], [-6, -30, 6]]) boxF(ctx, x, y, f, dx, dy + by, 1, h, E.col, 0); }
  // Arme
  const ay = Math.round(arm);
  boxF(ctx, x, y, f, -36, -52 + by, 13, 30, S2, 3);
  boxF(ctx, x, y, f, -38, -24 + by, 15, 12, S1, 3);
  boxF(ctx, x, y, f, 20, -52 + by - ay, 13, 30, S2, 3);
  boxF(ctx, x, y, f, 20 + Math.round(arm * 0.6), -24 + by - ay * 2, 16, 13, S1, 3);
  // Kopf
  boxF(ctx, x, y, f, -8, -72 + by, 20, 16, S3, 3);
  boxF(ctx, x, y, f, -8, -74 + by, 20, 4, MOSS, 1);
  const eye = kneel ? c('#4a4440') : c(o.rage ? WUXING[o.el].col : '#ffe27a');
  boxF(ctx, x, y, f, 2, -66 + by, 4, 2, eye, 0); boxF(ctx, x, y, f, 8, -66 + by, 3, 2, eye, 0);
  boxF(ctx, x, y, f, 1, -60 + by, 10, 2, S2, 0);
}

class Berggeist extends BeastBoss {
  constructor(x, y) {
    super(x, y, { kind: 'berggeist', name: 'Berggeist der fünf Elemente', title: 'BERGGEIST DER FÜNF ELEMENTE', sub: 'ER HÜTET DEN STEINLEIB DES AFFENKÖNIGS',
      rage: ['DER BERG ERWACHT', 'ZWEI ELEMENTE AUF EINMAL'], w: 50, h: 70, hp: 1100, maxHp: 1100, poiseMax: 100,
      colors: ['#8a8278', '#a8a094', '#4a7a3a', '#ffe27a'], el: 0, gait: 0 });
  }
  idle() { if (this.t % 80 === 0) FX.burst(this.x, this.y - 70, ['#8a8278', '#4a7a3a'], 2, 0.6, 1, 20, 0.05); }
  think(P) {
    const d = Math.abs(P.x - this.x), E = WUXING[this.el];
    switch (this.mode) {
      case 'walk':
        this.facePlayer();
        if (this.cd <= 0) {
          if (d < 70 && Math.random() < 0.45) this.go('punchWind', this.sp(22));
          else this.go('castWind', this.sp(this.chain ? 16 : 34));
          break;
        }
        if (d > 80) this.vx += (this.facing * (this.phase === 2 ? 0.8 : 0.6) - this.vx) * 0.08; else this.vx *= 0.8;
        break;
      case 'punchWind': this.vx *= 0.8; if (--this.mt <= 0) this.go('punch', 14); break;
      case 'punch':
        if (this.mt === 14) { this.vx = this.facing * 3; G.shake = Math.max(G.shake, 4); }
        this.vx *= 0.85;
        this.attackBox(14, -50, 44, 46, 14, 4, -5);
        if (--this.mt <= 0) this.go('rec', this.sp(30));
        break;
      case 'castWind':
        this.vx *= 0.75;
        if (this.mt % 3 === 0) FX.burst(this.x + this.facing * 6, this.y - 42, [E.col, '#ffffff'], 1, 1.2, 1, 16, 0);
        if (--this.mt <= 0) this.cast(P);
        break;
      // Erde: springt und landet schwer, Felsen regnen
      case 'slam':
        if (this.mt < 112 && this.onGround) {
          G.shake = 12; G.hitstop = Math.max(G.hitstop, 4); this.vx = 0;
          FX.burst(this.x, this.y, ['#e8b43a', '#c9b9a6'], 30, 3.4, 2, 30);
          this.hitDone = false; this.attackBox(-46, -30, 92, 30, 13, 3, -5);
          const n = this.phase === 2 ? 6 : 4, cols = ['#a8782a', '#e8b43a', '#ffe27a'];
          for (let i = 0; i < n; i++) G.effects.push(new RockFall(clamp(P.x + (i - (n - 1) / 2) * 40 + (Math.random() * 12 - 6), 20, LEVEL.w - 20), this.y, i * 7));
          G.effects.push(new BeastWave(this.x + 24, this.y, 1, 3, cols), new BeastWave(this.x - 24, this.y, -1, 3, cols));
          this.after();
        } else if (--this.mt <= 0) this.after();
        break;
      default: this.mode = 'walk';
    }
  }
  // nach einem Element: nächster Stein, in Phase 2 gleich noch eins
  after() {
    this.el = (this.el + 1) % 5;
    if (this.phase === 2 && !this.chain) { this.chain = true; this.go('castWind', 16); return; }
    this.chain = false; this.go('rec', this.sp(44));
  }
  cast(P) {
    const E = WUXING[this.el], gy = this.y;
    FX.burst(this.x, this.y - 42, [E.col, '#ffffff'], 16, 2.4, 2, 22, 0);
    G.msg = { text: E.name, t: 50 };
    switch (E.id) {
      case 'metall': {                                  // Klingenfächer
        const ox = this.x + this.facing * 16, oy = this.y - 44, a0 = Math.atan2(P.y - 16 - oy, P.x - ox), n = this.phase === 2 ? 7 : 5;
        for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.18; G.effects.push(new EnemyShot(ox, oy, Math.cos(a) * 3.4, Math.sin(a) * 3.4, 9, '#e8eef8')); }
        break;
      }
      case 'holz': {                                    // Wurzeln unter dem Spieler
        const offs = this.phase === 2 ? [0, -40, 40, -80, 80] : [0, -44, 44];
        offs.forEach((o, i) => G.effects.push(new GroundSpike(clamp(P.x + o, 16, LEVEL.w - 16), gy, i * 8)));
        break;
      }
      case 'wasser': {                                  // Flutwellen nach beiden Seiten
        const cols = ['#2a5aa8', '#4a9aff', '#bfe6ff'];
        G.effects.push(new BeastWave(this.x + 24, gy, 1, 3.6, cols), new BeastWave(this.x - 24, gy, -1, 3.6, cols));
        if (this.phase === 2) G.effects.push(new BeastWave(this.x + 24, gy, 1, 2.2, cols), new BeastWave(this.x - 24, gy, -1, 2.2, cols));
        break;
      }
      case 'feuer': {                                   // Feuerbögen
        const n = this.phase === 2 ? 6 : 4;
        for (let i = 0; i < n; i++) { const dx = clamp(P.x - this.x, -220, 220) + (i - (n - 1) / 2) * 30; G.effects.push(new FengFire(this.x, this.y - 60, dx / 44, -4 - Math.random())); }
        break;
      }
      case 'erde':
        this.facePlayer(); this.vx = clamp((P.x - this.x) / 40, -4, 4); this.vy = -7.6; this.onGround = false; this.go('slam', 120);
        return;
    }
    this.after();
  }
  die() {
    Enemy.prototype.die.call(this);
    FX.burst(this.x, this.y - this.h / 2, [...WUXING.map(e => e.col), '#ffffff'], 80, 4, 2, 60);
    G.shake = 14; G.hitstop = 20;
    G.effects = G.effects.filter(e => !(e instanceof BeastWave || e instanceof RockFall || e instanceof GroundSpike || e instanceof FengFire));
    Jingu.bossWon(this);
  }
  drawBody(ctx, x, white) {
    const m = this.mode, spd = Math.abs(this.vx);
    this.gait += spd * 0.14;
    const E = WUXING[this.el];
    if (!white) softGlow(ctx, x, this.y - 40, m === 'castWind' ? 60 : 40, E.rgb, m === 'castWind' ? 0.3 : this.phase === 2 ? 0.18 : 0.08);
    const o = { white, t: this.t, el: this.el, rage: this.phase === 2, gait: this.gait, move: spd > 0.2, kneel: this.stagger > 0, arm: 0 };
    if (m === 'punchWind') o.arm = 8;
    if (m === 'punch') o.arm = -6;
    if (m === 'castWind') o.arm = 4 + Math.sin(this.t * 0.4) * 2;
    const jx = m && m.endsWith('Wind') && (this.t >> 1) % 2 ? 1 : 0;
    drawBerggeist(ctx, x + jx, this.y, this.facing, o);
  }
}

// ============================================================
//  Knochendämonin (Baigujing): versteckt sich in drei Menschengestalten.
//  Mit den Feueraugen siehst du die Knochen unter der Haut. Ansprechen oder
//  schlagen reißt die Maske herunter. Nach je einem Drittel flieht sie in
//  die nächste Gestalt. Erst die dritte fällt wirklich.
// ============================================================
function drawBaigu(ctx, x, y, f, o) {
  const W = o.white, c = col => W || col, t = o.t || 0;
  const BONE = c('#f0ece4'), BONE2 = c('#c8c0b0'), ROBE = c('#e8e4ec'), ROBE2 = c('#b8b0c8'), HAIR = c('#1a1420'), RED = c('#8a2a4a');
  const by = Math.round(Math.sin(t * 0.08) * 2), claw = o.claw || 0;
  // zerrissenes Gewand, schwebt
  for (let i = 0; i < 5; i++) { const h = 10 + ((t >> 3) + i * 2) % 4; boxF(ctx, x, y, f, -10 + i * 4, -14 + by, 3, h, i % 2 ? ROBE2 : ROBE, 0); }
  boxF(ctx, x, y, f, -9, -34 + by, 18, 22, ROBE, 2);
  boxF(ctx, x, y, f, -9, -24 + by, 18, 2, RED, 0);
  for (let i = 0; i < 3; i++) boxF(ctx, x, y, f, -5, -32 + by + i * 3, 10, 1, BONE2, 0);       // Rippen durchs Gewand
  // langes schwarzes Haar
  boxF(ctx, x, y, f, -9, -46 + by, 6, 24, HAIR, 1);
  boxF(ctx, x, y, f, -7, -50 + by, 14, 5, HAIR, 1);
  // Schädel
  boxF(ctx, x, y, f, -4, -46 + by, 12, 12, BONE, 2);
  boxF(ctx, x, y, f, 1, -42 + by, 3, 3, c(o.rage ? '#ff3b6a' : '#2a1a2a'), 0); boxF(ctx, x, y, f, 5, -42 + by, 2, 3, c(o.rage ? '#ff3b6a' : '#2a1a2a'), 0);
  boxF(ctx, x, y, f, 2, -37 + by, 6, 1, c('#2a1a2a'), 0);
  // Knochenarme mit Krallen
  boxF(ctx, x, y, f, -12, -32 + by, 2, 14, BONE2, 0);
  boxF(ctx, x, y, f, 8, -32 + by, 2 + claw, 2, BONE, 0);
  boxF(ctx, x, y, f, 9 + claw, -33 + by, 4, 1, BONE, 0); boxF(ctx, x, y, f, 9 + claw, -31 + by, 4, 1, BONE, 0); boxF(ctx, x, y, f, 9 + claw, -29 + by, 3, 1, BONE, 0);
  if (o.reif && !W) boxF(ctx, x, y, f, -5, -48 + by, 14, 2, '#ffd36b', 0);                   // der gestohlene Stirnreif
}

class Baigujing extends BeastBoss {
  constructor(x, y) {
    super(x, y, { kind: 'baigujing', name: 'Knochendämonin', title: 'KNOCHENDÄMONIN', sub: 'SIE TRÄGT DEN GOLDENEN STIRNREIF',
      rage: ['WEISSE KNOCHEN', 'SIE WIRD SCHNELLER'], w: 16, h: 44, hp: 840, maxHp: 840, poiseMax: 60,
      colors: ['#f0ece4', '#c8c0b0', '#8a2a4a', '#1a1420'], stage: 0, disguised: true, fly: false,
      rig: clonePose(HERO_POSES.idle), look: BAIGU_LOOKS[0] });
    this.home = x; this.lockHp = this.hp;
  }
  update() {
    if (this.disguised && this.hp < this.lockHp) { this.hp = this.lockHp; this.unmask(); }
    super.update();
  }
  ai() {
    if (this.disguised) {
      if (this.stage === 0) this.active = false;            // nach der ersten Maske bleibt der Kampf an (Ausgang zu)
      if (this.revealing && !Story.talking) { this.revealing = false; this.unmask(); return; }
      if (this.revealing) { this.vx = 0; return; }
      const P = this.player;
      if (Math.abs(P.x - this.x) < 60) { this.vx *= 0.8; this.facePlayer(); }
      else { if (this.t % 160 === 0) this.facing = this.x > this.home ? -1 : 1; this.vx = this.facing * 0.4; }
      return;
    }
    const thr = [this.maxHp * 2 / 3, this.maxHp / 3];
    if (this.stage < 2 && this.hp <= thr[this.stage] && this.stagger <= 0) return this.flee();
    super.ai();
  }
  unmask() {
    if (!this.disguised) return;
    this.disguised = false; this.fly = true; this.active = true; this.vy = -2;
    this.facePlayer(); this.go('roar', 80);
    G.msg = { text: this.title, sub: ['DIE MASKE FÄLLT', 'SCHON WIEDER SIE', 'IHR LETZTES GESICHT'][this.stage], t: 170 };
    FX.burst(this.x, this.y - 24, ['#f0ece4', '#c8c0b0', '#8a2a4a', '#ffffff'], 40, 3, 2, 36, 0);
    Explore.boss = this;
  }
  flee() {
    FX.burst(this.x, this.y - 24, ['#f0ece4', '#c8c0b0', '#1a1420'], 46, 3.4, 2, 40, 0);
    G.effects = G.effects.filter(e => !(e instanceof SkullShot || e instanceof GroundSpike));
    this.stage++; this.disguised = true; this.fly = false; this.mode = 'walk'; this.vx = 0; this.vy = 0;
    this.look = BAIGU_LOOKS[this.stage]; this.lockHp = this.hp; this.poise = 0;
    const P = this.player;
    this.x = this.home = (P.x < LEVEL.w / 2 ? 58 - this.stage * 6 : 20 + this.stage * 6) * TILE + 8;
    this.y = 12 * TILE;
    G.msg = { text: 'SIE IST GEFLOHEN', sub: 'SIE VERSTECKT SICH IN EINER NEUEN GESTALT', t: 180 };
  }
  talkTo() {
    const L = BAIGU_LINES[this.stage];
    Story.talk(L, [null, Jingu.hasEyes() ? 'Meine Augen brennen. Unter der Haut sehe ich nur weiße Knochen!' : 'Irgendetwas stimmt hier nicht...']);
    this.revealing = true;
  }
  targetPose() {
    return heroPose(Math.abs(this.vx) > 0.2 ? 'run' : 'idle', this.t);
  }
  think(P) {
    const tx = clamp(P.x + (this.x < P.x ? -1 : 1) * 80, 30, LEVEL.w - 30), ty = clamp(P.y - 46, 60, 12 * TILE - 10);
    const fast = this.stage + (this.phase === 2 ? 1 : 0);
    switch (this.mode) {
      case 'walk':
        this.facePlayer();
        this.vx += (clamp((tx - this.x) * 0.05, -2.4, 2.4) - this.vx) * 0.06;
        this.vy += (clamp((ty + Math.sin(this.t * 0.06) * 8 - this.y) * 0.05, -2, 2) - this.vy) * 0.06;
        if (this.cd <= 0) this.pick();
        break;
      case 'shardWind': this.vx *= 0.85; this.vy *= 0.85; if (--this.mt <= 0) this.go('shard', 30); break;
      case 'shard':
        this.vx *= 0.9; this.vy *= 0.9;
        if (this.mt % 14 === 0) {
          const ox = this.x + this.facing * 8, oy = this.y - 30, a0 = Math.atan2(P.y - 16 - oy, P.x - ox), n = 3 + fast;
          for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.2; G.effects.push(new EnemyShot(ox, oy, Math.cos(a) * 3.2, Math.sin(a) * 3.2, 8, '#f0ece4')); }
        }
        if (--this.mt <= 0) this.go('rec', this.sp(30));
        break;
      case 'clawWind':
        this.facePlayer(); this.vx *= 0.8; this.vy += ((P.y - 10) - this.y) * 0.02;
        if (--this.mt <= 0) { this.vx = this.facing * (5.4 + fast * 0.4); this.vy = clamp((P.y - 6 - this.y) / 14, -3, 3); this.go('claw', 26); }
        break;
      case 'claw':
        this.attackBox(-6, -42, 28, 42, 12, 4, -4);
        if (this.t % 2 === 0) FX.burst(this.x - this.facing * 8, this.y - 24, ['#f0ece4', '#8a2a4a'], 1, 0.5, 1, 14, 0);
        this.vy *= 0.94;
        if (this.wall || --this.mt <= 0) { this.vx *= 0.3; this.go('rec', this.sp(32)); }
        break;
      case 'spikeWind':
        this.vx *= 0.85; this.vy = -0.6;
        if (--this.mt <= 0) {
          const offs = [0, -46, 46, -92, 92].slice(0, 3 + Math.min(2, fast));
          offs.forEach((o, i) => G.effects.push(new GroundSpike(clamp(P.x + o, 16, LEVEL.w - 16), 12 * TILE, i * 7, ['#8a8278', '#f0ece4', '#ffffff'])));
          this.go('rec', this.sp(40));
        }
        break;
      case 'skullWind':
        this.vx *= 0.85; this.vy *= 0.85;
        if (--this.mt <= 0) {
          const n = 2 + Math.min(2, fast);
          for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.9; G.effects.push(new SkullShot(this.x, this.y - 30, Math.cos(a) * 1.8, Math.sin(a) * 1.8, 9, '#f0ece4')); }
          this.go('rec', this.sp(36));
        }
        break;
      default: this.mode = 'walk';
    }
  }
  pick() {
    const r = Math.random(), d = Math.abs(this.player.x - this.x);
    if (d < 100 && r < 0.4) return this.go('clawWind', this.sp(24));
    if (r < 0.35) return this.go('shardWind', this.sp(22));
    if (r < 0.6) return this.go('spikeWind', this.sp(30));
    if (r < 0.8 && this.stage > 0) return this.go('skullWind', this.sp(28));
    return this.go('clawWind', this.sp(24));
  }
  die() {
    Enemy.prototype.die.call(this);
    FX.burst(this.x, this.y - 24, ['#f0ece4', '#c8c0b0', '#8a2a4a', '#ffd36b', '#ffffff'], 80, 4, 2, 60);
    G.shake = 14; G.hitstop = 20;
    G.effects = G.effects.filter(e => !(e instanceof SkullShot || e instanceof GroundSpike || e instanceof EnemyShot));
    Jingu.bossWon(this);
  }
  draw(ctx) {
    if (!this.disguised) return super.draw(ctx);
    const white = this.flash > 0 ? '#ffffff' : null;
    drawHero(ctx, this.x, this.y, this.facing, this.rig, this.look, { tint: white, grounded: this.onGround, vx: this.vx, vy: this.vy, t: this.t });
    // Feueraugen: die Knochen schimmern durch
    if (Jingu.hasEyes() && !white && (this.t % 90 < 50)) {
      ctx.globalAlpha = 0.25 + Math.sin(this.t * 0.2) * 0.1;
      drawBaigu(ctx, this.x, this.y + 2, this.facing, { t: this.t });
      ctx.globalAlpha = 1;
    }
    const P = G.player;
    if (Math.abs(P.x - this.x) < 30 && Math.abs(P.y - this.y) < 26 && !Story.talking) pixelText(ctx, Story.fmt('{interact} REDEN'), this.x, this.y - 56, '#f3e9dc', 'center');
  }
  drawBody(ctx, x, white) {
    if (!white) softGlow(ctx, x, this.y - 26, 30, '240,220,255', this.phase === 2 ? 0.2 : 0.1);
    drawBaigu(ctx, x, this.y, this.facing, { white, t: this.t, rage: this.phase === 2, claw: this.mode === 'claw' ? 4 : this.mode === 'clawWind' ? -2 : 0, reif: true });
  }
}

// ---------- Questline, Teil 15 bis 20 ----------
const WK4_QUESTS = {
  wk15: { line: 'wukong', part: 15, from: 'event', name: 'Das Brummen im Dschungel',
    desc: 'Tief unter dem Affenwald brummt etwas, leise wie eine Glocke unter Wasser. Im Affenwald hat sich ein Loch im Boden aufgetan.',
    goals: [{ t: 'visit', room: 'saeulenkammer', text: 'Folge dem Brummen tief unter den Affenwald' },
      { t: 'pillar', text: 'Berühre die Säule in der Rüstung des Affenkönigs' }],
    reward: { xp: 1500, pts: 1 },
    intro: [[null, 'Das Brummen kommt von unten. Im Affenwald hat sich ein Loch im Boden geöffnet. Da geht es hinab.']],
    outro: [[null, 'Die Säule erkennt die Rüstung. Sie summt, die goldenen Ringe leuchten auf. Du versuchst, sie zu heben. Sie bewegt sich keinen Fingerbreit.'],
      [BUDDHA_VOICE, 'Ruyi Jingu Bang. Dreizehntausendfünfhundert Pfund, und doch gehorchte er nur einem.'],
      [BUDDHA_VOICE, 'Der Stab schläft, weil seine Seele zerstreut ist. Vier Relikte trugen sie: die Augen, den Leib, die Kraft und den Reif.'],
      [BUDDHA_VOICE, 'Die Augen verbrannten in Laozis Ofen, über dem Wolkenfels. Dort beginnst du.']] },
  wk16: { line: 'wukong', part: 16, from: 'npc', name: 'Feueraugen',
    desc: 'Laozi wohnt im Tushita-Palast über dem Wolkenfels. In seinem Ofen der acht Trigramme saß der Affe einst 49 Tage und bekam Augen aus Feuer und Gold.',
    goals: [{ t: 'visit', room: 'tushita', text: 'Flieg über den Wolkenfels zum Tushita-Palast' }, { t: 'talk', npc: 'laozi' },
      { t: 'ofen', n: 40, text: 'Halte im Ofen der acht Trigramme durch (Sekunden)' },
      { t: 'find', text: 'Nimm die Feueraugen aus der Glut' }],
    reward: { xp: 2000, pts: 1, label: 'die Feueraugen', fn: out => Jingu.gainRelic('seele_augen', out) },
    outro: [[LAOZI, 'Du hast sie! Gut. Ich hatte schon Angst, mein Ofen behält sie für immer.'],
      [null, 'Alles wirkt plötzlich schärfer. Hinter jedem Schatten sehe ich, was wirklich da ist.'],
      [BUDDHA_VOICE, 'Gut. Nun der Leib. Fünfhundert Jahre lag er unter meiner Hand. Geh links am Ende der Welt vorbei zum Fünf-Elemente-Berg.']] },
  wk17: { line: 'wukong', part: 17, from: 'npc', name: 'Unter dem Berg',
    desc: 'Buddha hielt den Affen fünfhundert Jahre unter dem Fünf-Elemente-Berg fest. Der Berg liegt links vom Ende der Welt. Ein Geist aus fünf Elementen hütet dort seinen Leib.',
    goals: [{ t: 'visit', room: 'fuenfberg', text: 'Geh links am Ende der Welt vorbei zum Fünf-Elemente-Berg' },
      { t: 'berggeist', text: 'Besiege den Berggeist der fünf Elemente' }],
    reward: { xp: 2500, pts: 1, label: 'den Steinleib', fn: out => Jingu.gainRelic('seele_leib', out) },
    outro: [[null, 'Unter dem Geröll liegt ein Abdruck im Fels, genau so groß wie ich. Er ist warm. Etwas davon fließt in meine Hände.'],
      [BUDDHA_VOICE, 'Der Leib ist geborgen. Die Kraft des Stabs aber gehörte dem Meer. Frag Ao Guang, ob er sie dir zurückgibt.']] },
  wk18: { line: 'wukong', part: 18, from: 'npc', name: 'Die Kraft der vier Meere',
    desc: 'Ruyi Jingu Bang hielt einst das Ostmeer zusammen. Seine Kraft ist bei Ao Guang im Kristallpalast geblieben. Er gibt sie nur dem, der seine Meeresgarde besteht.',
    goals: [{ t: 'talk', npc: 'aoguang', text: 'Sprich mit Ao Guang im Kristallpalast' },
      { t: 'wellen', n: 3, text: 'Besteh die Wellen der Meeresgarde' }],
    reward: { xp: 2500, pts: 1, label: 'die Kraft der vier Meere', fn: out => Jingu.gainRelic('seele_kraft', out) },
    outro: [[AOGUANG, 'Drei Wellen, und du stehst noch. So hat er auch gekämpft.'],
      [AOGUANG, 'Nimm sie. Die Kraft der vier Meere. Sie war immer seine, ich habe sie nur aufbewahrt.'],
      [BUDDHA_VOICE, 'Bleibt der Reif. Frag Zhu Bajie. Er weiß, wer ihn genommen hat, auch wenn er es nicht gern erzählt.']] },
  wk19: { line: 'wukong', part: 19, from: 'npc', name: 'Weiße Knochen',
    desc: 'Den goldenen Stirnreif hat die Knochendämonin gestohlen. Sie versteckt sich in Menschengestalt auf dem Weißknochengrat über dem Gao-Hof. Mit den Feueraugen siehst du, wer sie wirklich ist.',
    goals: [{ t: 'talk', npc: 'bajie', text: 'Frag Zhu Bajie auf dem Gao-Hof nach dem Reif' },
      { t: 'visit', room: 'knochengrat', text: 'Steig vom Gao-Hof hinauf zum Weißknochengrat' },
      { t: 'baigu', text: 'Entlarve und besiege die Knochendämonin' }],
    reward: { xp: 3000, pts: 1, label: 'den goldenen Stirnreif', fn: out => Jingu.gainRelic('seele_reif', out) },
    outro: [[null, 'Zwischen den Knochen liegt ein schmaler goldener Reif. Er ist schwerer, als er aussieht.'],
      [BUDDHA_VOICE, 'Augen, Leib, Kraft und Reif. Bring sie zur Säule.']] },
  wk20: { line: 'wukong', part: 20, from: 'npc', name: 'Die Seele des Stabs',
    desc: 'Du hast alle vier Seelenrelikte. Bring sie zu Ruyi Jingu Bang in der Säulenkammer unter dem Affenwald.',
    goals: [{ t: 'pillar', text: 'Bring die vier Relikte zur Säule (in der Rüstung des Affenkönigs)' }],
    reward: { xp: 5000, pts: 3 },
    outro: [[null, 'Die vier Relikte steigen aus meinen Händen auf und versinken in der Säule. Die goldenen Ringe glühen.'],
      [null, 'Die Säule brummt jetzt so laut, dass der Boden zittert. Aber sie rührt sich immer noch nicht. Sie wartet. Nicht auf mich.'],
      [BUDDHA_VOICE, 'Hörst du das? Hoch oben auf dem Blumenfruchtberg antwortet etwas.'],
      [BUDDHA_VOICE, 'Der Stein. Er ist aufgewacht.']] },
};
for (const id in WK4_QUESTS) { const Q = WK4_QUESTS[id]; Q.id = id; if (!Q.reward.mon) Q.reward.mon = Math.max(30, Math.round(Q.reward.xp / 3 / 5) * 5); QUESTS[id] = Q; }
for (const Q of Object.values(QUESTS).filter(o => o.line === 'wukong')) {
  Q.total = Object.values(QUESTS).filter(o => o.line === 'wukong').length;
  const nx = Object.values(QUESTS).find(o => o.line === 'wukong' && o.part === Q.part + 1);
  Q.next = nx ? nx.id : undefined;
}
// Was die Leute sagen, wenn man sie für ein Questziel anspricht
const JINGU_TALK = {
  wk16: [[LAOZI, 'Ein Affe in einer goldenen Rüstung. Das hatten wir schon einmal. Danach war mein Palast ein Trümmerhaufen.'],
    [LAOZI, 'Seine Augen? Die sind in meinem Ofen geblieben. Neunundvierzig Tage hat er darin gesessen und ist nicht verbrannt.'],
    [LAOZI, 'Wenn du sie willst, geh hinein und halte es aus. Das Feuer kommt aus acht Öffnungen. Und von der Decke.']],
  wk18: [[AOGUANG, 'Die Kraft der Säule? Die hat mein Meer nie verlassen.'],
    [AOGUANG, 'Aber ich gebe sie nicht jedem Affen in Gold. Meine Garde soll dich prüfen. Drei Wellen. Bleib stehen, dann gehört sie dir.']],
  wk19: [[ZHU, 'Der Reif? ... Ach, der Reif. Die Weiße Knochendame. Sie hat dem Meister den Reif gestohlen, als ich... nun ja, gerade geschlafen habe.'],
    [ZHU, 'Sie sieht aus wie ein Mädchen, eine Großmutter, ein alter Mann. Ich bin jedes Mal drauf reingefallen. Der Affe nie, wegen seiner Augen.'],
    [ZHU, 'Oben über meinem Hof liegt der Weißknochengrat. Ich zeig dir den Weg. Hinter dir.']],
};
WK_TALK.laozi = () => Westen.companion('laozi', LAOZI, ['Pfirsiche sind gut. Unsterblichkeitspillen sind besser. Finger weg von beiden.', 'Mein Ofen brennt seit zehntausend Jahren. Er war nur einmal kurz aus, wegen eines Affen.', 'Das Dao, das man benennen kann, ist nicht das ewige Dao. Das Essen, das man riecht, ist meistens meins.']);
for (const npc of ['laozi', 'aoguang', 'bajie']) {
  const orig = WK_TALK[npc];
  WK_TALK[npc] = () => {
    const id = Westen.curGoal(npc, 'talk');
    if (id && JINGU_TALK[id]) Story.talk(...JINGU_TALK[id]);
    if (orig) orig();
  };
}
WK_TALK.aoguang = (orig => () => { if (Jingu.waveOn()) return Story.talk([AOGUANG, 'Kämpf! Reden kannst du danach.']); orig(); })(WK_TALK.aoguang);

for (const [id, name, tier, how, ok] of [
  ['feuerauge', 'Feuerauge', 'e', 'Laozis Ofen überstanden.', () => Quests.done('wk16')],
  ['fuenf_elemente', 'Fünf Elemente', 's', 'Den Berggeist der fünf Elemente besiegt.', () => titleStat('berggeist') >= 1],
  ['meeresgarde', 'Kraft der vier Meere', 'e', 'Ao Guangs Meeresgarde bestanden.', () => Quests.done('wk18')],
  ['durchschaut', 'Durchschaut', 's', 'Die Knochendämonin entlarvt.', () => titleStat('baigujing') >= 1],
  ['stabseele', 'Die Seele des Stabs', 'l', 'Ruyi Jingu Bang geweckt.', () => Quests.done('wk20')],
]) TITLES.push({ id, name, tier, how, ok, col: TITLE_TIERS[tier].col });

// ---------- Ablauf ----------
const JINGU_BOSSES = {
  berggeist: { room: 'fuenfberg', pos: [52, 12], make: (x, y) => new Berggeist(x, y), respawn: true },
  baigujing: { room: 'knochengrat', pos: [40, 12], make: (x, y) => new Baigujing(x, y), when: () => !Wukong.data().baigu },
};
const SEA_WAVES = [
  [['kappa', 18, 12], ['kappa', 30, 12], ['kappa', 50, 12], ['onibi', 24, 6], ['onibi', 46, 5]],
  [['oni', 16, 12], ['kappa', 26, 12], ['oni', 54, 12], ['kappa', 64, 12], ['onibi', 20, 5], ['onibi', 40, 4]],
  [['oni', 14, 12], ['oni', 62, 12], ['affenkrieger', 24, 12], ['affenkrieger', 48, 12], ['kappa', 36, 12], ['onibi', 30, 4], ['onibi', 54, 5]],
];
const Jingu = {
  ofenF: 0, ofenP: 0, wave: 0, waveE: [], waveT: 0, bar: null,
  hasEyes() { return Items.count('seele_augen') > 0 || !!Wukong.data().relics; },
  wearing() { return G.player && G.player.look.armor === 'affenruestung'; },
  gainRelic(id, out) {
    Items.gain(id, 1, true);
    Items.note(MATERIALS[id].name, MATERIALS[id].col, true);
    out.push(MATERIALS[id].name.toUpperCase());
  },
  waveOn() { return this.wave > 0 && Explore.roomId === 'kristallpalast'; },
  goalOf(t) { return Westen.curGoal(null, t); },
  load(id) {
    this.ofenF = 0; this.ofenP = 0; this.wave = 0; this.waveE = []; this.waveT = 0; this.bar = null;
    const W = Explore.world();
    for (const [kind, B] of Object.entries(JINGU_BOSSES)) {
      if (B.room !== id || W.dead['boss:' + kind] > W.time || (B.when && !B.when())) continue;
      const b = B.make(B.pos[0] * TILE + 8, B.pos[1] * TILE); b.facing = -1;
      if (B.respawn) b.spawnKey = 'boss:' + kind;
      G.enemies.push(b); Explore.boss = b;
    }
  },
  bossWon(b) {
    if (!Explore.active) return;
    const D = Wukong.data(), r = (a, z) => a + Math.floor(Math.random() * (z - a + 1));
    if (b.kind === 'baigujing') D.baigu = true;
    Items.gain('affenhaar', r(3, 6)); Traits.addMon(r(150, 240));
    if (Math.random() < 0.6) Items.gain('eisenerz', r(1, 3));
    Quests.on(b.kind === 'baigujing' ? 'baigu' : 'berggeist');
    Quests.on('boss', { id: b.kind });
    Save.write();
  },
  update(R, near, press) {
    const id = Explore.roomId, W = Explore.world(), P = G.player, D = Wukong.data();
    // Schlüssel aus dem Fortschritt
    for (const [k, q] of [['jinguhoehle', 'wk15'], ['tushita', 'wk16'], ['fuenfberg', 'wk17'], ['knochengrat', 'wk19']])
      if (Quests.known(q) && !W.keys.includes(k)) { W.keys.push(k); Save.write(); }
    // Spielstände, die Teil 3 schon vorher abgeschlossen haben
    if (Quests.done('wk14') && !Quests.known('wk15') && !Story.talking) Quests.start('wk15');
    // die Säule
    if (id === PILLAR.room && !D.staff && near(PILLAR.c * TILE + 8, 12 * TILE, 34) && press()) this.touchPillar();   // nach Teil 5: Säule fort (wukong5.js)
    // Laozis Ofen
    if (id === 'bagua') this.furnace(P);
    if (id === EYES_AT.room && this.goalOf('find') === 'wk16' && near(EYES_AT.c * TILE + 8, EYES_AT.r * TILE) && press()) {
      FX.burst(EYES_AT.c * TILE + 8, EYES_AT.r * TILE - 10, ['#ffb347', '#ffd36b', '#ffffff'], 30, 2.4, 2, 30, -0.02);
      Quests.advance('wk16');
    }
    // Meeresgarde
    if (id === 'kristallpalast') this.waves();
    // Knochendämonin: Ansprechen reißt die Maske herunter
    if (id === 'knochengrat') for (const e of G.enemies) if (e instanceof Baigujing && e.disguised && !e.revealing && !e.dead
      && Math.abs(P.x - e.x) < 30 && Math.abs(P.y - e.y) < 26 && press()) { e.facePlayer(); e.talkTo(); }
  },
  touchPillar() {
    const name = G.player.look.name;
    if (!this.wearing()) { Story.talk([name, 'Die Säule ist eiskalt. Sie rührt sich nicht. Als würde sie mich nicht erkennen.']); return; }
    const g = this.goalOf('pillar');
    if (g === 'wk15') { G.shake = 8; FX.burst(PILLAR.c * TILE + 8, 9 * TILE, ['#ffd36b', '#ffffff'], 40, 3, 2, 40, -0.02); Quests.on('pillar'); return; }
    if (g === 'wk20') {
      const miss = SOUL_RELICS.filter(r => Items.count(r) < 1);
      if (miss.length) { Story.talk([name, 'Es fehlt noch: ' + miss.map(r => MATERIALS[r].name).join(', ') + '.']); return; }
      for (const r of SOUL_RELICS) Items.take(r, 1);
      Wukong.data().relics = true; Save.write();
      G.shake = 16; G.hitstop = 16;
      FX.burst(PILLAR.c * TILE + 8, 8 * TILE, ['#ffd36b', '#ffb347', '#7af0ff', '#c9b9a6', '#ffffff'], 90, 4, 2, 70, -0.02);
      Quests.on('pillar');
      return;
    }
    Story.talk([name, Wukong.data().relics ? 'Die Säule brummt tief und gleichmäßig. Sie wartet.' : 'Die Säule summt leise unter meiner Hand.']);
  },
  // Ofen der acht Trigramme: Feuer aus acht Öffnungen und von der Decke
  furnace(P) {
    const s = Quests.data.act.wk16;
    if (!s || QUESTS.wk16.goals[s.g].t !== 'ofen' || Story.talking || P.state === 'dead') return;
    if (++this.ofenF % 60 === 0) { s.n++; if (s.n >= 40) { G.effects = G.effects.filter(e => !(e instanceof VentFire || e instanceof FengFire || e instanceof BeastWave)); G.msg = { text: 'DAS FEUER ERLISCHT', sub: 'IN DER GLUT LIEGT ETWAS', t: 180 }; Quests.advance('wk16'); return; } }
    const gy = 12 * TILE, every = s.n < 15 ? 90 : s.n < 30 ? 72 : 60;
    if (this.ofenF % every === 0) {
      const xs = VENT_COLS.map(c => c * TILE + 8), p = this.ofenP++ % 5;
      if (p === 0) xs.forEach((x, i) => i % 2 === 0 && G.effects.push(new VentFire(x, gy, 0)));
      else if (p === 1) xs.forEach((x, i) => i % 2 === 1 && G.effects.push(new VentFire(x, gy, 0)));
      else if (p === 2) { const dir = P.x < LEVEL.w / 2 ? 1 : -1; xs.forEach((x, i) => G.effects.push(new VentFire(x, gy, (dir > 0 ? i : 7 - i) * 7))); }
      else if (p === 3) [0, -52, 52].forEach((o, i) => G.effects.push(new VentFire(clamp(P.x + o, 20, LEVEL.w - 20), gy, i * 10)));   // der Boden reißt unter dir auf
      else { const cols = ['#c8372d', '#ff7a2a', '#ffd36b'], x0 = 36 * TILE + 8;                                     // Glutwelle über den Boden
        G.effects.push(new BeastWave(x0, gy, 1, 2.8, cols), new BeastWave(x0, gy, -1, 2.8, cols)); }
    }
    // Glut von der Decke, gern dorthin, wo du stehst
    if (s.n >= 8 && this.ofenF % (s.n < 25 ? 55 : 38) === 0) {
      const x = clamp(P.x + (Math.random() * 60 - 30), 20, LEVEL.w - 20);
      G.effects.push(new FengFire(x, 2 * TILE + 4, (Math.random() - 0.5) * 0.6, 0.5));
    }
  },
  // Ao Guangs Meeresgarde: drei Wellen, die Türen bleiben solange zu
  waves() {
    const s = Quests.data.act.wk18;
    if (!s || QUESTS.wk18.goals[s.g].t !== 'wellen') { this.wave = 0; return; }
    if (Story.talking || G.player.state === 'dead') return;
    if (this.wave === 0) {                                   // nach einem Sturz geht es mit der nächsten Welle weiter
      if (s.n >= 3) { Quests.advance('wk18'); return; }
      if (++this.waveT > 60) this.spawnWave(s.n + 1);
      return;
    }
    const alive = this.waveE.filter(e => !e.dead).length;
    this.bar.hp = alive;
    if (alive > 0) return;
    if (s.n < this.wave) { s.n = this.wave; Save.write(); }
    if (this.wave >= 3) {
      this.wave = 0; Explore.boss = null; this.bar = null;
      Quests.advance('wk18');
      return;
    }
    if (++this.waveT > 90) this.spawnWave(this.wave + 1);
  },
  spawnWave(n) {
    this.wave = n; this.waveT = 0; this.waveE = [];
    for (const [kind, c, r] of SEA_WAVES[n - 1]) {
      const e = ENEMY_MAKERS[kind](c * TILE + 8, r * TILE); e.facing = c < 36 ? 1 : -1; e.awake = true;
      FX.burst(e.x, e.y - 10, ['#7af0ff', '#bfe6ff', '#ffffff'], 12, 2, 2, 20, -0.02);
      this.waveE.push(e); G.enemies.push(e);
    }
    this.bar = { active: true, dead: false, dying: false, title: 'MEERESGARDE · WELLE ' + n + '/3', hp: this.waveE.length, maxHp: this.waveE.length, phase: n === 3 ? 2 : 1, poise: 0, poiseMax: 1, stagger: 0 };
    Explore.boss = this.bar;
    G.msg = { text: 'WELLE ' + n, sub: ['DIE GARDE STEIGT AUS DEM MEER', 'MEHR VON IHNEN', 'DIE LETZTE WELLE'][n - 1], t: 120 };
  },

  // ---------- Zeichnen ----------
  draw(ctx, R) {
    const id = Explore.roomId, t = G.frame, P = G.player, D = Wukong.data();
    if (id === 'dschungelhoehle' || id === PILLAR.room) drawVines(ctx, R.cols, t);
    if (id === PILLAR.room && !D.staff) {
      const x = PILLAR.c * TILE + 8;
      drawJinguPillar(ctx, x, 12 * TILE, 2 * TILE, t, D.relics ? 1 : Quests.done('wk15') ? 0.5 : 0.2);
      if (Math.abs(P.x - x) < 34 && Math.abs(P.y - 12 * TILE) < 26 && !Story.talking) pixelText(ctx, Story.fmt('{interact} BERÜHREN'), x, 12 * TILE - 60, '#ffd36b', 'center');
      else if (this.goalOf('pillar')) pixelText(ctx, '?', x, 12 * TILE - 70 - ((t >> 4) % 2) * 2, '#e8b43a', 'center', 16);
    }
    if (id === 'tushita') drawLaoziFurnace(ctx, 58 * TILE, 12 * TILE, t, false);
    if (id === 'bagua') {
      for (let i = 0; i < VENT_COLS.length; i++) drawVent(ctx, VENT_COLS[i] * TILE + 8, 12 * TILE, i, t);
      if (this.goalOf('find') === 'wk16') {
        const x = EYES_AT.c * TILE + 8, y = EYES_AT.r * TILE - 10 + Math.sin(t * 0.08) * 2;
        softGlow(ctx, x, y, 22, '255,180,70', 0.45);
        for (const dx of [-5, 5]) { vbox(ctx, x + dx - 3, y - 2, 6, 4, '#ffd36b', 1); ctx.fillStyle = '#c8372d'; ctx.fillRect(Math.round(x + dx - 1), Math.round(y - 1), 2, 2); }
        if (Math.abs(P.x - x) < 22 && Math.abs(P.y - EYES_AT.r * TILE) < 26 && !Story.talking) pixelText(ctx, Story.fmt('{interact} NEHMEN'), x, y - 20, '#ffd36b', 'center');
      }
    }
    if (id === 'fuenfberg') drawFiveFingers(ctx, t);
    if (id === STONE.room && D.relics) softGlow(ctx, STONE.c * TILE + 8, STONE.r * TILE - 16, 30 + Math.sin(t * 0.1) * 4, '255,214,110', 0.35);
  },
  hud(ctx) {
    const s = Quests.data.act.wk16;
    if (Explore.roomId === 'bagua' && s && QUESTS.wk16.goals[s.g].t === 'ofen') {
      const w = 120, x = Math.round(VW / 2 - w / 2), y = 34, k = s.n / 40;
      ctx.fillStyle = '#1a0f24'; ctx.fillRect(x - 1, y - 1, w + 2, 6);
      vbox(ctx, x, y, Math.round(w * k), 4, '#ff7a2a', 0);
    }
  },
};
Explore.hooks.push(Jingu);

// Ruyi Jingu Bang: eine Eisensäule mit goldenen Ringen, vom Boden bis an die Decke
function drawJinguPillar(ctx, x, gy, top, t, glow) {
  const h = gy - top, w = 24;
  softGlow(ctx, x, gy - h / 2, 40 + glow * 30, '255,200,90', 0.08 + glow * 0.22 + Math.sin(t * 0.05) * 0.04 * glow);
  vbox(ctx, x - w / 2, top, w, h, '#2a2a34', 1);
  vbox(ctx, x - w / 2, top, 4, h, '#3a3a46', 0);
  ctx.fillStyle = '#1a1a22'; ctx.fillRect(Math.round(x + w / 2 - 3), top, 2, h);
  // goldene Ringe oben und unten
  for (const y0 of [top, gy - 22]) {
    vbox(ctx, x - w / 2 - 2, y0, w + 4, 22, '#c8962a', 1);
    vbox(ctx, x - w / 2 - 2, y0 + 3, w + 4, 3, '#ffe27a', 0);
    vbox(ctx, x - w / 2 - 2, y0 + 16, w + 4, 3, '#ffe27a', 0);
  }
  // eingravierte Zeichen in der Mitte
  for (let i = 0; i < 5; i++) {
    const y = top + 40 + i * 16, on = glow > 0.3 && ((t >> 3) + i) % 10 < 7;
    ctx.fillStyle = on ? '#ffd36b' : '#5a4a2a';
    ctx.fillRect(Math.round(x - 3), y, 6, 1); ctx.fillRect(Math.round(x), y - 3, 1, 8); ctx.fillRect(Math.round(x - 3), y + 4, 6, 1);
  }
  if (glow >= 1 && t % 6 === 0) FX.burst(x + (Math.random() * 20 - 10), gy - Math.random() * h, ['#ffd36b', '#ffffff'], 1, 0.5, 1, 30, -0.03);
}
// Ranken, die von der Höhlendecke hängen
function drawVines(ctx, cols, t) {
  for (let c = 3; c < cols - 2; c += 5 + (c * 7) % 4) {
    const len = 24 + (c * 13) % 46, x0 = c * TILE + (c * 5) % 12;
    for (let y = 0; y < len; y += 4) {
      const x = Math.round(x0 + Math.sin(t * 0.03 + c + y * 0.08) * (y / len) * 3);
      ctx.fillStyle = y % 12 < 4 ? '#3a7a3a' : '#2a5a2a'; ctx.fillRect(x, 2 * TILE + y, 2, 4);
      if (y % 16 === 8) { ctx.fillStyle = '#6ac04a'; ctx.fillRect(x + ((c + y) % 2 ? 2 : -2), 2 * TILE + y, 2, 2); }
    }
  }
}
// großer Bronzeofen in Laozis Palast
function drawLaoziFurnace(ctx, x, gy, t) {
  softGlow(ctx, x, gy - 30, 46, '255,140,50', 0.18 + Math.sin(t * 0.1) * 0.05);
  for (const dx of [-24, 18]) vbox(ctx, x + dx, gy - 12, 6, 12, '#6a4a2a', 1);
  vbox(ctx, x - 30, gy - 50, 60, 40, '#8a6a3a', 3);
  vbox(ctx, x - 26, gy - 46, 52, 4, '#c8962a', 0);
  vbox(ctx, x - 26, gy - 18, 52, 3, '#c8962a', 0);
  vbox(ctx, x - 10, gy - 38, 20, 14, '#2a1408', 1);
  ctx.fillStyle = (t >> 3) % 2 ? '#ff7a2a' : '#ffb347'; ctx.fillRect(Math.round(x - 8), gy - 30, 16, 6);
  vbox(ctx, x - 20, gy - 60, 40, 10, '#6a4a2a', 2);
  vbox(ctx, x - 4, gy - 68, 8, 8, '#c8962a', 1);
  if (t % 5 === 0) FX.burst(x + (Math.random() * 10 - 5), gy - 70, ['#c8c0b0', '#8a8278'], 1, 0.4, 2, 40, -0.03);
}
// Öffnung im Ofenboden mit ihrem Trigramm an der Wand
function drawVent(ctx, x, gy, i, t) {
  vbox(ctx, x - 9, gy - 2, 18, 2, '#2a1408', 0);
  ctx.fillStyle = (t >> 4) % 2 ? '#ff7a2a' : '#c8372d'; ctx.fillRect(Math.round(x - 6), gy - 1, 12, 1);
  const bits = [7, 0, 5, 2, 6, 1, 4, 3][i];               // acht Trigramme: drei Linien, ganz oder gebrochen
  for (let k = 0; k < 3; k++) {
    const y = gy - 70 - k * 5;
    ctx.fillStyle = '#c8962a';
    if (bits >> k & 1) ctx.fillRect(Math.round(x - 7), y, 14, 2);
    else { ctx.fillRect(Math.round(x - 7), y, 5, 2); ctx.fillRect(Math.round(x + 2), y, 5, 2); }
  }
}
// die fünf Finger am Horizont: Buddhas Hand wurde zum Berg
function drawFiveFingers(ctx, t) {
  const cx = 36 * TILE, gy = 12 * TILE;
  ctx.globalAlpha = 0.5;
  [[-96, 70], [-48, 104], [0, 118], [48, 106], [104, 64]].forEach(([dx, h], i) => {
    vbox(ctx, cx + dx - 16, gy - h, 32, h, i === 4 ? '#8a7a6a' : '#9a8a7a', 4);
    vbox(ctx, cx + dx - 12, gy - h - 4, 24, 8, '#b8a894', 3);
  });
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#c8372d'; ctx.fillRect(cx - 10, gy - 112, 20, 26);              // Buddhas Siegel auf dem Gipfel
  ctx.fillStyle = '#ffd36b'; for (let k = 0; k < 4; k++) ctx.fillRect(cx - 6, gy - 108 + k * 6, 12, 2);
}
