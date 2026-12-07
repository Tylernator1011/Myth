'use strict';
// ============================================================
//  Questline "Der Stein vom Blumenfruchtberg", Teil 3: die drei Bestien
//    Goldpanzer-Nashorn (Goldene Weide, rechts vom Gao-Hof)  -> Goldenes Kettenhemd
//    Feuerfalke (Feuerhorst, über der Affenspitze)            -> Phönixfederkappe
//    Wolkenhirsch (Wolkenweide, rechts vom Wolkenfels)        -> Wolkenschreiter-Stiefel
//  Aus den drei Teilen schmiedet Tetsu die Rüstung des Affenkönigs.
// ============================================================

// ---------- Arenen ----------
Object.assign(ROOMS, {
  goldweide: { name: 'Goldene Weide', realm: 'mensch', theme: 'rice', cols: 72, rows: 14, map: [12, -1, 3, 1],
    solid: [[0, 12, 72, 2]],
    plat: [[14, 8, 6], [52, 8, 6]],
    exits: [{ s: 'L', a: 9, b: 11, to: 'gaohof', bossLock: true }],
    deco: [['scarecrow', 6, 12]] },
  feuerhorst: { name: 'Feuerhorst', realm: 'mensch', theme: 'endworld', cols: 72, rows: 14, map: [24, -8, 3, 1],
    solid: [[0, 12, 2, 2], [6, 12, 66, 2]],
    plat: [[1, 8, 7], [22, 8, 6], [44, 7, 6], [62, 9, 6]],
    exits: [{ s: 'D', a: 2, b: 5, to: 'affenspitze', bossLock: true }] },
  wolkenweide: { name: 'Wolkenweide', realm: 'mensch', theme: 'heaven', cols: 72, rows: 14, map: [38, -3, 3, 1],
    solid: [[0, 12, 72, 2]],
    plat: [[12, 8, 6], [32, 7, 8], [54, 8, 6]],
    exits: [{ s: 'L', a: 9, b: 11, to: 'wolkenfels', bossLock: true }] },
});
ROOMS.gaohof.exits.push({ s: 'R', a: 6, b: 8, to: 'goldweide', need: 'bestien' });
ROOMS.affenspitze.exits.push({ s: 'U', a: 4, b: 7, to: 'feuerhorst', need: 'bestien' });
ROOMS.wolkenfels.exits.push({ s: 'R', a: 7, b: 9, to: 'wolkenweide', need: 'bestien' });
Object.assign(KEYS, { bestien: { name: 'Buddhas Segen', sub: 'DIE DREI BESTIEN SIND ERWACHT', col: '#ffd36b' } });

// ---------- Beute: drei Teile der Rüstung (Questgegenstände) ----------
Object.assign(MATERIALS, {
  kettenhemd: { name: 'Goldenes Kettenhemd', col: '#ffd36b', k: '鎖', from: 'dem Goldpanzer-Nashorn' },
  phoenixkappe: { name: 'Phönixfederkappe', col: '#ff7a2a', k: '鳳', from: 'dem Feuerfalken' },
  wolkenstiefel: { name: 'Wolkenschreiter-Stiefel', col: '#e8f4ff', k: '雲', from: 'dem Wolkenhirsch' },
});
ARMORS.push({ id: 'affenruestung', name: 'Rüstung des Affenkönigs', base: 'panzer', w: 1, def: 0.4,
  pal: { s: 'affenkoenig', iron: '#c8962a', gold: '#ffe27a' },
  src: { src: 'craft', mats: { affenhaar: 10, kettenhemd: 1, phoenixkappe: 1, wolkenstiefel: 1, eisenerz: 4 }, mon: 800 },
  m: { hp: 20, dmg: 6, jump: 8 },
  desc: 'Goldenes Kettenhemd, Phönixfederkappe und Wolkenschreiter-Stiefel. Einst trug sie der Affenkönig.' });
Object.assign(ENEMY_XP, { nashorn: 700, feuerfalke: 700, wolkenhirsch: 700 });

const BEASTS = {
  nashorn: { room: 'goldweide', pos: [56, 12], part: 'kettenhemd', make: (x, y) => new Nashorn(x, y) },
  feuerfalke: { room: 'feuerhorst', pos: [52, 5], part: 'phoenixkappe', make: (x, y) => new Feuerfalke(x, y) },
  wolkenhirsch: { room: 'wolkenweide', pos: [54, 12], part: 'wolkenstiefel', make: (x, y) => new Wolkenhirsch(x, y) },
};

// ---------- Effekte ----------
// Bodenwelle in eigener Farbe
class BeastWave extends FengWave {
  constructor(x, y, dir, spd, cols) { super(x, y, dir, spd); this.cols = cols; }
  draw(ctx) {
    const h = 8 + ((this.t * 3) % 9), [a, b, c] = this.cols;
    vbox(ctx, this.x - 4, this.y - h, 8, h, a, 2);
    vbox(ctx, this.x - this.dir * 9 - 3, this.y - h + 4, 6, h - 4, b, 1);
    ctx.fillStyle = c; ctx.fillRect(Math.round(this.x) - 1, this.y - h - 2, 2, 2);
  }
}
// Fels fällt von oben: erst ein Schatten am Boden
class RockFall {
  constructor(x, gy, delay) { Object.assign(this, { x, gy, t: -(delay || 0), y: -20, vy: 0, done: false, hit: false }); }
  onParry() { this.hit = true; this.done = true; FX.burst(this.x, this.y, ['#c9b9a6', '#ffffff'], 8, 1.6, 1, 14, 0); }
  update() {
    this.t++;
    if (this.t < 40) return;
    this.vy = Math.min(this.vy + 0.35, 8); this.y += this.vy;
    const P = G.player;
    if (!this.hit && Math.abs(P.x - this.x) < 11 && this.y > P.y - P.h && this.y - 12 < P.y) { if (P.hurt(10, Math.sign(P.x - this.x) || 1, -3, this)) this.hit = true; }
    if (this.y >= this.gy) { this.done = true; G.shake = Math.max(G.shake, 3); FX.burst(this.x, this.gy - 4, ['#c9b9a6', '#8a7a6a', '#ffd36b'], 12, 2.4, 2, 22); }
  }
  draw(ctx) {
    if (this.t < 0) return;
    const k = Math.min(1, this.t / 40);
    ctx.fillStyle = `rgba(20,14,10,${0.25 + k * 0.35})`; ctx.fillRect(Math.round(this.x - 4 - k * 6), this.gy - 2, Math.round(8 + k * 12), 2);
    if (this.t >= 40) { vbox(ctx, this.x - 6, this.y - 12, 12, 12, '#8a7a6a', 2); vbox(ctx, this.x - 3, this.y - 10, 5, 4, '#c9b9a6', 0); }
  }
}
// Gewitterwolke über dem Spieler, dann schlägt ein Blitz ein
class BoltCloud {
  constructor(x, gy, delay) { Object.assign(this, { x, gy, t: -(delay || 0), done: false, hit: false }); }
  onParry() { this.hit = true; }
  update() {
    this.t++;
    if (this.t === 50) { G.shake = Math.max(G.shake, 4); FX.burst(this.x, this.gy - 4, ['#fff6b0', '#ffffff', '#9fd8ff'], 14, 2.4, 1, 18, 0); }
    if (this.t >= 50 && this.t < 60 && !this.hit) {
      const P = G.player;
      if (Math.abs(P.x - this.x) < 10 && P.y > 20) { if (P.hurt(11, Math.sign(P.x - this.x) || 1, -3, this)) this.hit = true; }
    }
    if (this.t > 72) this.done = true;
  }
  draw(ctx) {
    if (this.t < 0) return;
    const cy = 22, a = this.t > 60 ? Math.max(0, (72 - this.t) / 12) : Math.min(1, this.t / 14);
    ctx.globalAlpha = a;
    for (let i = -2; i <= 2; i++) vbox(ctx, this.x + i * 7 - 6, cy - 4 + Math.abs(i) * 2 + Math.sin(this.t * 0.2 + i) * 1, 12, 9, this.t > 40 ? '#5a5a7a' : '#8a8aa8', 0);
    if (this.t < 50 && (this.t >> 2) % 2) { ctx.fillStyle = 'rgba(255,246,176,0.5)'; ctx.fillRect(Math.round(this.x) - 1, cy + 8, 2, this.gy - cy - 8); }
    if (this.t >= 50 && this.t < 60) {
      let x = this.x, y = cy + 6;
      ctx.fillStyle = '#fff6b0';
      while (y < this.gy) { const nx = this.x + ((y * 7 + this.t * 13) % 9) - 4; ctx.fillRect(Math.round(Math.min(x, nx)) - 1, y, Math.abs(nx - x) + 3, 8); x = nx; y += 8; }
      ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(Math.round(this.x) - 1, cy + 6, 2, this.gy - cy - 6);
    }
    ctx.globalAlpha = 1;
  }
}
// weicher runder Schein
function softGlow(ctx, x, y, r, rgb, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.globalCompositeOperation = 'source-over';
}
// Wolkenwirbel (nur Zierde)
function cloudPuff(x, y, n = 2) { FX.burst(x, y, ['#ffffff', '#e8f4ff', '#ffe9b0'], n, 0.7, 2, 30, -0.02); }

// ---------- gemeinsame Grundlage ----------
class BeastBoss extends Enemy {
  constructor(x, y, o) {
    super(x, y);
    Object.assign(this, { boss: true, kbMul: 0.3, grabbable: false, cd: 60, poise: 0, stagger: 0, phase: 1, active: false }, o);
  }
  update() { if (this.stagger > 0 && --this.stagger === 0) { this.mode = 'walk'; this.cd = 30; } super.update(); }
  breakPoise(t = 140) {
    this.poise = 0; this.stagger = t; this.mode = 'kneel'; this.hitDone = true; this.vx = 0;
    G.shake = Math.max(G.shake, 6);
    FX.burst(this.x, this.y - this.h, ['#ffd36b', '#ffffff'], 20, 2.6, 2, 24, 0);
    FX.num(this.x, this.y - this.h - 14, 'BETÄUBT', '#ffd36b');
  }
  sp(n) { return Math.round(n * (this.phase === 2 ? 0.8 : 1)); }
  go(mode, mt) { this.mode = mode; this.mt = mt; this.hitDone = false; this.done1 = false; }
  ai() {
    const P = this.player;
    if (this.stagger > 0) {                       // benommen: Flieger sinken zu Boden
      this.vx *= 0.8;
      if (this.fly) this.vy = this.onGround ? 0 : Math.min(this.vy + 0.35, 5);
      return;
    }
    if (!this.active) {
      this.vx *= 0.8; if (this.fly) this.vy *= 0.8;
      this.idle();
      if (Math.abs(P.x - this.x) < 300 && Math.abs(P.y - this.y) < 160 && P.state !== 'dead') {
        this.active = true; this.facePlayer(); this.go('roar', 80);
        G.msg = { text: this.title, sub: this.sub, t: 170 };
      }
      return;
    }
    if (P.state === 'dead') { this.vx *= 0.8; if (this.fly) this.vy *= 0.8; this.mode = 'walk'; return; }
    if (this.cd > 0) this.cd--;
    if (this.mode === 'walk' && this.phase === 1 && this.hp < this.maxHp * 0.5) {
      this.phase = 2; this.vx = 0; this.go('roar', 80);
      G.msg = { text: this.rage[0], sub: this.rage[1], t: 140 };
      return;
    }
    if (this.mode === 'roar') {
      this.vx *= 0.7; if (this.fly) this.vy *= 0.8;
      if (this.mt === 60) { G.shake = 10; FX.burst(this.x + this.facing * 20, this.y - this.h * 0.7, ['#ffffff', ...this.colors.slice(0, 2)], 20, 3, 1, 20, 0); }
      if (--this.mt <= 0) { this.mode = 'walk'; this.cd = 30; }
      return;
    }
    if (this.mode === 'rec') { this.vx *= 0.8; if (this.fly) this.vy *= 0.85; if (--this.mt <= 0) { this.mode = 'walk'; this.cd = this.phase === 2 ? 22 : 38; } return; }
    if (this.mode === 'kneel') { this.mode = 'walk'; return; }
    this.think(P);
  }
  idle() {}
  die() {
    super.die();
    FX.burst(this.x, this.y - this.h / 2, [...this.colors, '#ffffff'], 70, 4, 2, 60);
    G.shake = 14; G.hitstop = 20;
    G.effects = G.effects.filter(e => !(e instanceof BeastWave || e instanceof RockFall || e instanceof BoltCloud || e instanceof FengFire));
    Bestien.won(this);
  }
  draw(ctx) {
    const sx = this.hitstun > 0 && G.hitstop > 0 ? (G.frame % 2 ? 1 : -1) : 0, white = this.flash > 0 ? '#ffffff' : null;
    this.drawBody(ctx, this.x + sx, white);
    if (white) return;
    if (this.mode && this.mode.endsWith('Wind') && (this.t >> 2) % 2) pixelText(ctx, '!', this.x, this.y - this.h - 22, '#ff3b3b', 'center', 16);
    if (this.stagger > 0) for (let i = 0; i < 3; i++) {
      const a = this.t * 0.12 + i * 2.1, sx2 = this.x + this.facing * this.w * 0.3 + Math.cos(a) * 12, sy = this.y - this.h - 4 + Math.sin(a) * 4;
      ctx.fillStyle = '#ffd36b'; ctx.fillRect(Math.round(sx2) - 1, Math.round(sy), 3, 1); ctx.fillRect(Math.round(sx2), Math.round(sy) - 1, 1, 3);
    }
  }
}

// ============================================================
//  Goldpanzer-Nashorn: Ansturm (gegen die Wand -> betäubt, Felsen fallen),
//  Hornstoß, Stampfer mit Goldwellen. Phase 2: doppelter Ansturm, Beben.
// ============================================================
function drawNashorn(ctx, x, y, f, o) {
  const W = o.white, c = col => W || col, t = o.t || 0;
  const G1 = c('#e8b43a'), G2 = c('#a8782a'), G3 = c('#ffe27a'), HIDE = c('#6a6a72'), HIDE2 = c('#4a4a52');
  const gait = o.gait || 0, hy = Math.round(o.headY || 0), lift = Math.round(o.lift || 0), kneel = o.kneel;
  // Beine
  for (const [dx, off, col] of [[-26, 0, HIDE2], [-14, Math.PI, HIDE], [10, Math.PI, HIDE2], [20, 0, HIDE]]) {
    const sw = o.move ? Math.round(Math.sin(gait + off) * 3) : 0, up = o.move ? Math.round(Math.max(0, Math.cos(gait + off)) * 3) : 0;
    const top = -14 + (dx > 0 && kneel ? 6 : 0);
    boxF(ctx, x, y, f, dx + sw, top, 9, -top - up, col, 1);
    boxF(ctx, x, y, f, dx + sw, -5 - up, 9, 2, G2, 0);
    boxF(ctx, x, y, f, dx + sw - 1, -2 - up, 11, 2, c('#2a2a30'), 0);
  }
  const by = kneel ? 3 : 0;
  // Rumpf unter goldenem Panzer
  boxF(ctx, x, y, f, -32, -40 + by, 58, 28, HIDE, 3);
  boxF(ctx, x, y, f, -30, -44 + by, 52, 22, G1, 3);
  for (let i = 0; i < 5; i++) boxF(ctx, x, y, f, -28 + i * 10, -44 + by, 2, 22, G2, 0);       // Panzerplatten
  boxF(ctx, x, y, f, -30, -24 + by, 52, 2, G2, 0);
  for (let i = 0; i < 9; i++) boxF(ctx, x, y, f, -26 + i * 5, -21 + by + (i % 2), 2, 2, G3, 0); // Kettenglieder
  boxF(ctx, x, y, f, -24, -46 + by, 36, 3, G3, 1);
  for (const dx of [-20, -6, 8]) boxF(ctx, x, y, f, dx, -50 + by, 4, 5, G3, 1);               // Rückendornen
  boxF(ctx, x, y, f, -36, -36 + by, 5, 3, HIDE2, 0); boxF(ctx, x, y, f, -38, -34 + by, 2, 6, HIDE2, 0);   // Schwanz
  // Kopf
  const X = Math.round(o.head || 0), Y = hy + by - lift;
  boxF(ctx, x, y, f, 22 + X, -38 + Y, 20, 22, HIDE, 3);
  boxF(ctx, x, y, f, 22 + X, -40 + Y, 14, 6, G1, 1);                                            // Stirnplatte
  boxF(ctx, x, y, f, 38 + X, -28 + Y, 9, 12, HIDE, 2);                                           // Schnauze
  boxF(ctx, x, y, f, 22 + X, -44 + Y, 5, 6, HIDE2, 1);                                           // Ohr
  boxF(ctx, x, y, f, 42 + X, -40 + Y, 6, 12, G1, 1); boxF(ctx, x, y, f, 44 + X, -48 + Y, 4, 9, G1, 1); boxF(ctx, x, y, f, 45 + X, -53 + Y, 2, 6, G3, 0);  // großes Horn
  boxF(ctx, x, y, f, 34 + X, -42 + Y, 4, 5, G1, 1); boxF(ctx, x, y, f, 35 + X, -45 + Y, 2, 3, G3, 0);                                                     // kleines Horn
  if (kneel) { boxF(ctx, x, y, f, 30 + X, -32 + Y, 4, 1, c('#1a1408'), 0); boxF(ctx, x, y, f, 31 + X, -33 + Y, 2, 3, c('#1a1408'), 0); }
  else { boxF(ctx, x, y, f, 30 + X, -33 + Y, 4, 3, c(o.rage ? '#ff3b3b' : '#ffd36b'), 0); boxF(ctx, x, y, f, 32 + X, -32 + Y, 1, 1, c('#1a1408'), 0); }
  boxF(ctx, x, y, f, 44 + X, -20 + Y, 2, 2, c('#2a2a30'), 0);
}

class Nashorn extends BeastBoss {
  constructor(x, y) {
    super(x, y, { kind: 'nashorn', name: 'Goldpanzer-Nashorn', title: 'GOLDPANZER-NASHORN', sub: 'TRÄGT DAS KETTENHEMD DES AFFENKÖNIGS',
      rage: ['GOLDENE WUT', 'DER PANZER GLÜHT'], w: 56, h: 46, hp: 900, maxHp: 900, poiseMax: 90,
      colors: ['#e8b43a', '#6a6a72', '#ffe27a', '#a8782a'], gait: 0 });
  }
  idle() { if (this.t % 90 === 0) FX.dust(this.x + this.facing * 30, this.y, 2); }
  think(P) {
    const d = Math.abs(P.x - this.x);
    switch (this.mode) {
      case 'walk': {
        this.facePlayer();
        if (this.cd <= 0) { this.pick(d); break; }
        if (d > 80) this.vx += (this.facing * (this.phase === 2 ? 1 : 0.75) - this.vx) * 0.08; else this.vx *= 0.8;
        break;
      }
      case 'chargeWind':
        this.vx *= 0.7;
        if (this.mt % 6 === 0) FX.dust(this.x - this.facing * 24, this.y, 4);
        if (--this.mt <= 0) { this.facePlayer(); this.go('charge', 120); }
        break;
      case 'charge':
        this.vx = this.facing * (this.phase === 2 ? 6.6 : 5.8);
        if (this.t % 3 === 0) FX.dust(this.x - this.facing * 26, this.y, 2);
        this.attackBox(-26, -46, 70, 46, 14, 6, -4);
        if (this.wall === this.facing) {
          G.shake = 12; this.vx = -this.facing * 2;
          FX.burst(this.x + this.facing * 34, this.y - 30, ['#ffffff', '#c9b9a6', '#ffd36b'], 24, 3, 2, 26);
          const n = this.phase === 2 ? 7 : 5;
          for (let i = 0; i < n; i++) G.effects.push(new RockFall(clamp(P.x + (i - (n - 1) / 2) * 34 + (Math.random() * 10 - 5), 20, LEVEL.w - 20), this.y, i * 6));
          if (this.phase === 2 && !this.second) { this.second = true; this.facing = -this.facing; this.go('chargeWind', 22); }
          else { this.second = false; this.breakPoise(120); }
        } else if (--this.mt <= 0) { this.second = false; this.go('rec', 40); }
        break;
      case 'hornWind': this.vx *= 0.8; if (--this.mt <= 0) this.go('horn', 14); break;
      case 'horn':
        if (this.mt === 14) { this.vx = this.facing * 3.2; G.shake = Math.max(G.shake, 3); }
        this.vx *= 0.85;
        this.attackBox(16, -58, 44, 58, 13, 3, -8.5);
        if (--this.mt <= 0) this.go('rec', this.sp(34));
        break;
      case 'stompWind': this.vx *= 0.8; if (--this.mt <= 0) this.go('stomp', 12); break;
      case 'stomp':
        if (!this.done1) {
          this.done1 = true; G.shake = 9; G.hitstop = Math.max(G.hitstop, 4);
          const x0 = this.x + this.facing * 30, s = this.phase === 2 ? 3.8 : 3.1, cols = ['#a8782a', '#e8b43a', '#ffe27a'];
          FX.burst(x0, this.y, ['#ffe27a', '#e8b43a', '#c9b9a6'], 24, 3, 2, 28);
          G.effects.push(new BeastWave(x0, this.y, 1, s, cols), new BeastWave(x0, this.y, -1, s, cols));
          if (this.phase === 2) G.effects.push(new BeastWave(x0, this.y, this.facing, s * 0.6, cols));
        }
        this.attackBox(10, -40, 46, 40, 11, 3, -4);
        if (--this.mt <= 0) this.go('rec', this.sp(40));
        break;
      // Beben (Phase 2): springt, landet schwer, Felsen regnen
      case 'quakeWind': this.vx *= 0.7; if (--this.mt <= 0) { this.facePlayer(); this.vx = clamp((P.x - this.x) / 40, -4, 4); this.vy = -7.4; this.onGround = false; this.go('quake', 120); } break;
      case 'quake':
        if (this.mt < 112 && this.onGround) {
          G.shake = 12; G.hitstop = Math.max(G.hitstop, 4); this.vx = 0;
          FX.burst(this.x, this.y, ['#ffe27a', '#c9b9a6'], 30, 3.4, 2, 30);
          this.hitDone = false; this.attackBox(-44, -30, 88, 30, 13, 3, -5);
          for (let i = 0; i < 6; i++) G.effects.push(new RockFall(24 + Math.random() * (LEVEL.w - 48), this.y, i * 8));
          this.go('rec', this.sp(48));
        } else if (--this.mt <= 0) this.go('rec', 20);
        break;
      default: this.mode = 'walk';
    }
  }
  pick(d) {
    const r = Math.random();
    if (this.phase === 2 && r < 0.2) return this.go('quakeWind', 28);
    if (d < 90) return r < 0.5 ? this.go('hornWind', this.sp(24)) : r < 0.8 ? this.go('stompWind', this.sp(30)) : this.go('chargeWind', this.sp(40));
    return r < 0.6 ? this.go('chargeWind', this.sp(40)) : this.go('stompWind', this.sp(30));
  }
  drawBody(ctx, x, white) {
    const m = this.mode, mt = this.mt || 0, spd = Math.abs(this.vx);
    this.gait += spd * 0.16;
    const o = { white, t: this.t, rage: this.phase === 2, gait: this.gait, move: spd > 0.25, kneel: this.stagger > 0, headY: 0, head: 0, lift: 0 };
    if (m === 'chargeWind' || m === 'charge') { o.headY = 6; o.head = 3; }
    if (m === 'hornWind') { o.headY = 6; o.head = -2; }
    if (m === 'horn') { o.lift = mt > 6 ? 10 : 4; o.head = 4; }
    if (m === 'stompWind' || m === 'quakeWind') o.lift = 4;
    const jx = m && m.endsWith('Wind') && (this.t >> 1) % 2 ? 1 : 0;
    if (!white && this.phase === 2) softGlow(ctx, x, this.y - 26, 54, '255,200,90', 0.2 + Math.sin(this.t * 0.2) * 0.06);
    drawNashorn(ctx, x + jx, this.y, this.facing, o);
    if (!white && m === 'charge') { ctx.fillStyle = 'rgba(255,240,200,0.5)'; for (let i = 0; i < 4; i++) ctx.fillRect(Math.round(x - this.facing * (44 + ((this.t * 7 + i * 13) % 40))), this.y - 40 + i * 9, 14, 1); }
  }
}

// ============================================================
//  Feuerfalke: grün, violett, rot und gold, mit brennenden Flügeln.
//  Federfächer, Glutregen, Sturzflug mit Feuerspur (steckt danach fest).
//  Phase 2: größere Fächer, doppelter Sturzflug.
// ============================================================
function drawFalke(ctx, x, y, f, o) {
  const W = o.white, c = col => W || col, t = o.t || 0;
  const GR = c('#3fbf6f'), PU = c('#8a4ac8'), RD = c('#d8402a'), GO = c('#ffd36b'), GR2 = c('#2a8a4f');
  const flap = o.fold ? -6 : Math.round(Math.sin(t * (o.fast ? 0.45 : 0.25)) * 9), by = -6;
  // Schwanzfedern
  boxF(ctx, x, y, f, -22, -18 + by, 14, 3, GR, 1); boxF(ctx, x, y, f, -32, -16 + by, 12, 2, PU, 0); boxF(ctx, x, y, f, -40, -14 + by + Math.round(Math.sin(t * 0.1)), 9, 2, RD, 0);
  boxF(ctx, x, y, f, -38, -18 + by + Math.round(Math.sin(t * 0.1 + 1)), 7, 2, GO, 0);
  // hinterer Flügel (dunkler)
  const wing = (dx, k, a, b2, d) => {
    boxF(ctx, x, y, f, dx - 2, -24 + by - Math.round(flap * 0.4 * k), 14, 4, d ? mixHex(PU, -0.2) : PU, 1);
    boxF(ctx, x, y, f, dx - 12, -26 + by - Math.round(flap * k), 12, 4, d ? GR2 : GR, 1);
    boxF(ctx, x, y, f, dx - 22, -28 + by - Math.round(flap * 1.4 * k), 12, 3, d ? mixHex(RD, -0.2) : RD, 0);
    if (!W) for (let i = 0; i < 5; i++) {                                         // Flammen am Flügelrand
      const fx = dx - 22 + i * 7, fy = -28 + by - Math.round(flap * (1.4 - i * 0.2) * k), h = 4 + ((t >> 2) + i * 3) % 4 + (o.rage ? 3 : 0);
      boxF(ctx, x, y, f, fx, fy - h, 3, h, i % 2 ? '#ff7a2a' : '#ffb347', 0);
      if ((t + i * 5) % 9 < 3) boxF(ctx, x, y, f, fx + 1, fy - h - 2, 1, 2, '#fff2b0', 0);
    }
  };
  wing(2, 0.7, 0, 0, true);
  // Rumpf
  boxF(ctx, x, y, f, -10, -22 + by, 20, 12, RD, 2);
  boxF(ctx, x, y, f, 2, -20 + by, 8, 9, GO, 1);                                     // goldene Brust
  boxF(ctx, x, y, f, -8, -12 + by, 14, 3, PU, 0);
  // Krallen
  boxF(ctx, x, y, f, -2, -10 + by, 2, 6, GO, 0); boxF(ctx, x, y, f, 4, -10 + by, 2, 6, GO, 0);
  boxF(ctx, x, y, f, -3, -5 + by, 4, 1, c('#1a1408'), 0); boxF(ctx, x, y, f, 3, -5 + by, 4, 1, c('#1a1408'), 0);
  // Kopf mit Krone
  boxF(ctx, x, y, f, 8, -31 + by, 11, 10, GR, 2);
  boxF(ctx, x, y, f, 18, -27 + by, 6, 3, GO, 1); boxF(ctx, x, y, f, 22, -25 + by, 2, 2, c('#a8782a'), 0);     // Schnabel
  boxF(ctx, x, y, f, 14, -29 + by, 3, 3, c(o.rage ? '#ff3b3b' : '#fff27a'), 0); boxF(ctx, x, y, f, 15, -28 + by, 1, 1, c('#1a1408'), 0);
  boxF(ctx, x, y, f, 7, -36 + by, 3, 6, GO, 0); boxF(ctx, x, y, f, 4, -38 + by, 3, 6, PU, 0); boxF(ctx, x, y, f, 1, -37 + by, 3, 4, RD, 0);  // Federkrone
  wing(-2, 1, 0, 0, false);
  if (o.stuck && !W) { ctx.globalAlpha = 0.6; boxF(ctx, x, y, f, -14, -4, 30, 4, '#ff7a2a', 0); ctx.globalAlpha = 1; }
}

class Feuerfalke extends BeastBoss {
  constructor(x, y) {
    super(x, y, { kind: 'feuerfalke', name: 'Feuerfalke', title: 'FEUERFALKE', sub: 'TRÄGT DIE PHÖNIXFEDERKAPPE DES AFFENKÖNIGS',
      rage: ['LODERNDE SCHWINGEN', 'DER HIMMEL BRENNT'], w: 30, h: 28, hp: 750, maxHp: 750, poiseMax: 70, fly: true,
      colors: ['#d8402a', '#3fbf6f', '#8a4ac8', '#ffd36b'], gy: y });
    this.home = { x, y };
  }
  get ground() { return 12 * TILE; }
  idle() { this.vy = Math.sin(this.t * 0.05) * 0.4; }
  hover(tx, ty, k = 0.06, max = 2.6) {
    this.vx += (clamp((tx - this.x) * 0.05, -max, max) - this.vx) * k;
    this.vy += (clamp((ty - this.y) * 0.05, -max, max) - this.vy) * k;
  }
  feathers(P, n) {
    const ox = this.x + this.facing * 10, oy = this.y - 22, a0 = Math.atan2(P.y - 16 - oy, P.x - ox), cols = ['#3fbf6f', '#8a4ac8', '#d8402a', '#ffd36b'];
    for (let i = 0; i < n; i++) {
      const a = a0 + (i - (n - 1) / 2) * 0.22;
      G.effects.push(new EnemyShot(ox, oy, Math.cos(a) * 3, Math.sin(a) * 3, 8, cols[i % 4]));
    }
  }
  think(P) {
    const sideX = clamp(P.x + (this.x < P.x ? -1 : 1) * 90, 30, LEVEL.w - 30), highY = clamp(P.y - 92, 40, this.ground - 60);
    switch (this.mode) {
      case 'walk':
        this.facePlayer();
        this.hover(sideX, highY + Math.sin(this.t * 0.05) * 10);
        if (this.cd <= 0) this.pick();
        break;
      case 'featherWind': this.facePlayer(); this.hover(this.x, this.y - 6, 0.1, 1); if (--this.mt <= 0) this.go('feather', this.phase === 2 ? 40 : 24); break;
      case 'feather':
        this.vx *= 0.9; this.vy *= 0.9;
        if (this.mt % 12 === 0) this.feathers(P, this.phase === 2 ? 5 : 3);
        if (--this.mt <= 0) this.go('rec', this.sp(36));
        break;
      case 'emberWind': this.vx *= 0.9; this.vy = -0.8; if (this.mt % 4 === 0) FX.burst(this.x, this.y - 20, ['#ff7a2a', '#ffb347'], 2, 1, 1, 14, -0.05); if (--this.mt <= 0) this.go('ember', 36); break;
      case 'ember': {
        this.vx *= 0.9; this.vy *= 0.9;
        const n = this.phase === 2 ? 6 : 4;
        if (this.mt % Math.floor(36 / n) === 0 && this.mt > 0) {
          const dx = clamp(P.x - this.x, -200, 200) + (Math.random() * 80 - 40);
          G.effects.push(new FengFire(this.x, this.y - 16, dx / 40, -3 - Math.random() * 1.5));
        }
        if (--this.mt <= 0) this.go('rec', this.sp(34));
        break;
      }
      // Sturzflug: steigt auf, zielt, schießt schräg nach unten und hinterlässt Feuer
      case 'diveWind':
        this.facePlayer(); this.hover(this.x - this.facing * 30, highY - 24, 0.12, 2);
        if (this.mt % 3 === 0) FX.burst(this.x, this.y - 14, ['#ffb347', '#fff2b0'], 1, 0.6, 1, 12, 0);
        if (--this.mt <= 0) {
          const tx = P.x, ty = this.ground, a = Math.atan2(ty - this.y, tx - this.x), s = this.phase === 2 ? 6.6 : 5.8;
          this.vx = Math.cos(a) * s; this.vy = Math.sin(a) * s; this.facing = Math.sign(this.vx) || this.facing; this.go('dive', 90);
        }
        break;
      case 'dive':
        this.drop = 2;                                // fällt durch Plattformen bis zum Boden
        this.attackBox(-14, -30, 36, 30, 13, 4, -4);
        if (this.t % 3 === 0) G.effects.push(new FengFire(this.x, this.y - 10, 0, 0.5));
        if (this.onGround || this.y >= this.ground - 1 || this.wall) {
          G.shake = 8; this.vx = 0; this.vy = 0;
          FX.burst(this.x, this.y, ['#ff7a2a', '#ffb347', '#fff2b0'], 26, 3, 2, 26);
          const cols = ['#d8402a', '#ff7a2a', '#ffb347'];
          if (this.onGround || this.y >= this.ground - 1) G.effects.push(new BeastWave(this.x + 10, this.ground, 1, 2.8, cols), new BeastWave(this.x - 10, this.ground, -1, 2.8, cols));
          if (this.phase === 2 && !this.second) { this.second = true; this.go('diveWind', 26); }
          else { this.second = false; this.go('stuck', 90); }
        } else if (--this.mt <= 0) { this.second = false; this.go('rec', 30); }
        break;
      case 'stuck':                                   // steckt fest: Zeit für Treffer
        this.vx *= 0.7; this.vy = this.onGround ? 0 : Math.min(this.vy + 0.3, 4);
        if (this.t % 10 === 0) FX.burst(this.x, this.y - 8, ['#c9b9a6', '#ffb347'], 2, 0.8, 1, 18, -0.03);
        if (--this.mt <= 0) { this.vy = -3; this.onGround = false; this.go('rec', 20); }
        break;
      default: this.mode = 'walk';
    }
  }
  pick() {
    const r = Math.random();
    if (r < 0.38) return this.go('featherWind', this.sp(26));
    if (r < 0.66) return this.go('diveWind', this.sp(40));
    return this.go('emberWind', this.sp(30));
  }
  drawBody(ctx, x, white) {
    const m = this.mode;
    if (!white) {                                    // glühender Schein
      softGlow(ctx, x, this.y - 22, 34, this.phase === 2 ? '255,120,40' : '255,170,80', this.phase === 2 ? 0.3 : 0.18);
      if (this.t % 5 === 0 && m !== 'stuck') FX.burst(x - this.facing * 20, this.y - 26, ['#ff7a2a', '#ffb347'], 1, 0.5, 1, 18, -0.04);
    }
    drawFalke(ctx, x, this.y, this.facing, { white, t: this.t, rage: this.phase === 2, fold: m === 'dive' || m === 'stuck' || this.stagger > 0, fast: m === 'diveWind' || m === 'emberWind', stuck: m === 'stuck' });
  }
}

// ============================================================
//  Wolkenhirsch: groß, mit goldenem Schmuck, läuft durch die Luft.
//  Luftgalopp im Bogen, Geweihschwung, Blitzwolken, Wolkenstampfer.
//  Phase 2: goldener Schein, mehr Wolken und Blitze.
// ============================================================
function drawHirsch(ctx, x, y, f, o) {
  const W = o.white, c = col => W || col, t = o.t || 0;
  const FUR = c('#e8dcc8'), FUR2 = c('#c8b89a'), GO = c('#ffd36b'), GO2 = c('#c8962a'), DK = c('#5a4a3a');
  const gait = o.gait || 0, hy = Math.round(o.headY || 0), kneel = o.kneel;
  // Wolken unter den Hufen
  if (!W) for (let i = 0; i < 4; i++) {
    ctx.globalAlpha = 0.8;
    const cx = x + (i - 1.5) * 12 + Math.sin(t * 0.1 + i) * 2;
    vbox(ctx, cx - 7, y - 4 + Math.sin(t * 0.08 + i * 2) * 1.5, 14, 6, i % 2 ? '#ffffff' : '#e8f4ff', 0);
    ctx.globalAlpha = 1;
  }
  // Beine (schlank, im Galopp)
  for (const [dx, off, col] of [[-16, 0, FUR2], [-9, Math.PI, FUR], [10, Math.PI * 0.5, FUR2], [16, Math.PI * 1.5, FUR]]) {
    const sw = o.move ? Math.round(Math.sin(gait + off) * 5) : 0, up = o.move ? Math.round(Math.max(0, Math.cos(gait + off)) * 5) : 0;
    const top = -20 + (dx > 0 && kneel ? 8 : 0);
    boxF(ctx, x, y, f, dx, top, 4, 9, col, 0);
    boxF(ctx, x, y, f, dx + Math.round(sw * 0.7), top + 8, 3, Math.max(2, -top - 10 - up), col, 0);
    boxF(ctx, x, y, f, dx + sw, -4 - up, 4, 3, GO, 0);                                // goldene Hufe
  }
  const by = kneel ? 4 : 0;
  // Rumpf
  boxF(ctx, x, y, f, -20, -36 + by, 42, 17, FUR, 3);
  boxF(ctx, x, y, f, -16, -22 + by, 34, 3, c('#f8f0e0'), 0);                          // heller Bauch
  for (const [dx, dy] of [[-12, -32], [-4, -28], [6, -33], [-16, -27]]) boxF(ctx, x, y, f, dx, dy + by, 3, 2, c('#ffffff'), 0);   // Flecken
  boxF(ctx, x, y, f, -12, -38 + by, 22, 6, c('#c8372d'), 1);                          // Satteltuch
  boxF(ctx, x, y, f, -12, -34 + by, 22, 2, GO, 0);
  for (let i = 0; i < 4; i++) boxF(ctx, x, y, f, -10 + i * 6, -32 + by, 2, 3 + (i % 2), GO, 0);  // Goldquasten
  boxF(ctx, x, y, f, -24, -36 + by, 5, 5, c('#ffffff'), 1);                           // Stummelschwanz
  // Hals und Kopf
  const X = Math.round(o.head || 0), Y = hy + by;
  boxF(ctx, x, y, f, 14 + Math.round(X * 0.5), -48 + Math.round(Y * 0.6), 9, 16, FUR, 2);
  boxF(ctx, x, y, f, 13 + Math.round(X * 0.5), -40 + Math.round(Y * 0.6), 11, 3, GO, 0);   // goldener Halsreif
  boxF(ctx, x, y, f, 18 + X, -56 + Y, 13, 10, FUR, 2);
  boxF(ctx, x, y, f, 29 + X, -52 + Y, 6, 5, FUR2, 1); boxF(ctx, x, y, f, 33 + X, -52 + Y, 2, 2, DK, 0);   // Schnauze
  boxF(ctx, x, y, f, 16 + X, -58 + Y, 4, 4, FUR2, 0);                                 // Ohr
  if (kneel) boxF(ctx, x, y, f, 24 + X, -53 + Y, 3, 1, DK, 0);
  else { boxF(ctx, x, y, f, 24 + X, -54 + Y, 3, 3, c(o.rage ? '#ffe27a' : '#3a2a1a'), 0); boxF(ctx, x, y, f, 25 + X, -54 + Y, 1, 1, c('#ffffff'), 0); }
  boxF(ctx, x, y, f, 21 + X, -57 + Y, 8, 1, GO, 0);                                   // Stirnschmuck
  // Geweih aus Gold, weit verzweigt
  const ant = (ox, d) => {
    const A = d ? GO2 : GO;
    boxF(ctx, x, y, f, ox + X, -64 + Y, 2, 8, A, 0);
    boxF(ctx, x, y, f, ox - 4 + X, -66 + Y, 5, 2, A, 0); boxF(ctx, x, y, f, ox - 6 + X, -71 + Y, 2, 6, A, 0);
    boxF(ctx, x, y, f, ox + X, -72 + Y, 2, 8, A, 0); boxF(ctx, x, y, f, ox + 2 + X, -70 + Y, 5, 2, A, 0); boxF(ctx, x, y, f, ox + 6 + X, -75 + Y, 2, 6, A, 0);
    boxF(ctx, x, y, f, ox - 1 + X, -78 + Y, 2, 6, A, 0); boxF(ctx, x, y, f, ox - 4 + X, -80 + Y, 4, 2, A, 0);
  };
  ant(19, true); ant(24, false);
  if (!W && (t >> 3) % 6 === 0) boxF(ctx, x, y, f, 30 + X, -76 + Y, 1, 1, '#ffffff', 0);    // Glanz
}

class Wolkenhirsch extends BeastBoss {
  constructor(x, y) {
    super(x, y, { kind: 'wolkenhirsch', name: 'Wolkenhirsch', title: 'WOLKENHIRSCH', sub: 'TRÄGT DIE WOLKENSCHREITER-STIEFEL DES AFFENKÖNIGS',
      rage: ['HIMMELSGALOPP', 'DIE WOLKEN GEHORCHEN IHM'], w: 44, h: 54, hp: 850, maxHp: 850, poiseMax: 80, fly: true,
      colors: ['#e8dcc8', '#ffd36b', '#ffffff', '#c8372d'], gait: 0 });
  }
  get ground() { return 12 * TILE; }
  idle() { this.vy = (this.ground - 10 - this.y) * 0.05; if (this.t % 30 === 0) cloudPuff(this.x, this.y); }
  glide(tx, ty, k = 0.06, max = 2.2) {
    this.vx += (clamp((tx - this.x) * 0.05, -max, max) - this.vx) * k;
    this.vy += (clamp((ty - this.y) * 0.05, -max, max) - this.vy) * k;
  }
  think(P) {
    const d = Math.abs(P.x - this.x), baseY = this.ground - 14 - Math.sin(this.t * 0.03) * 8;
    switch (this.mode) {
      case 'walk': {
        this.facePlayer();
        const tx = d > 110 ? P.x - this.facing * 80 : d < 50 ? this.x - this.facing * 40 : this.x;
        this.glide(clamp(tx, 40, LEVEL.w - 40), baseY);
        if (this.t % 14 === 0) cloudPuff(this.x, this.y, 1);
        if (this.cd <= 0) this.pick(d);
        break;
      }
      // Luftgalopp: ein Bogen über den Spieler hinweg auf die andere Seite
      case 'gallopWind':
        this.facePlayer(); this.vx *= 0.8; this.glide(this.x, baseY, 0.1);
        if (this.mt % 5 === 0) cloudPuff(this.x - this.facing * 16, this.y, 2);
        if (--this.mt <= 0) {
          this.gx0 = this.x; this.gx1 = clamp(P.x + this.facing * 130, 40, LEVEL.w - 40); this.gy0 = this.y;
          this.go('gallop', this.phase === 2 ? 56 : 66); this.gT = this.mt;
        }
        break;
      case 'gallop': {
        const k = 1 - this.mt / this.gT, nx = this.gx0 + (this.gx1 - this.gx0) * k, ny = this.gy0 - Math.sin(k * Math.PI) * 70;
        this.vx = nx - this.x; this.vy = ny - this.y;
        this.attackBox(-22, -54, 54, 54, 12, 4, -5);
        if (this.t % 2 === 0) cloudPuff(this.x - this.facing * 10, this.y, this.phase === 2 ? 3 : 2);
        if (this.phase === 2 && this.mt % 16 === 0) G.effects.push(new FengFire(this.x, this.y - 6, 0, 1));
        if (--this.mt <= 0) { this.vx *= 0.3; this.vy = 0; this.facePlayer(); this.go('rec', this.sp(30)); }
        break;
      }
      case 'antlerWind': this.facePlayer(); this.vx *= 0.8; this.glide(this.x, baseY + 4, 0.1); if (--this.mt <= 0) this.go('antler', 16); break;
      case 'antler':
        if (this.mt === 16) { this.vx = this.facing * 3.4; G.shake = Math.max(G.shake, 3); }
        this.vx *= 0.86; this.vy *= 0.8;
        this.attackBox(14, -80, 46, 70, 13, 4, -6);
        if (--this.mt <= 0) this.go('rec', this.sp(32));
        break;
      case 'boltWind':
        this.vx *= 0.8; this.glide(this.x, baseY - 30, 0.08);
        if (this.mt % 4 === 0) FX.burst(this.x + this.facing * 22, this.y - 74, ['#fff6b0', '#ffffff'], 1, 0.8, 1, 12, 0);
        if (--this.mt <= 0) {
          const n = this.phase === 2 ? 5 : 3;
          for (let i = 0; i < n; i++) G.effects.push(new BoltCloud(clamp(P.x + (i - (n - 1) / 2) * 44 + (i ? 0 : 0), 16, LEVEL.w - 16), this.ground, Math.abs(i - (n - 1) / 2) * 10));
          this.go('rec', this.sp(50));
        }
        break;
      // Wolkenstampfer: steigt über den Spieler und fällt hart herab
      case 'stompWind':
        this.glide(P.x, clamp(P.y - 110, 30, this.ground - 90), 0.14, 3.2);
        if (this.mt % 4 === 0) cloudPuff(this.x, this.y, 2);
        if (--this.mt <= 0) { this.vx = 0; this.vy = 1; this.go('stomp', 70); }
        break;
      case 'stomp':
        this.vx *= 0.8; this.vy = Math.min(this.vy + 0.6, 9); this.drop = 2;
        this.attackBox(-24, -50, 48, 56, 14, 3, -5);
        if (this.onGround || this.y >= this.ground - 1) {
          G.shake = 10; G.hitstop = Math.max(G.hitstop, 4); this.vy = 0;
          const s = this.phase === 2 ? 3.6 : 3, cols = ['#c8d8f0', '#ffffff', '#ffd36b'];
          FX.burst(this.x, this.ground, ['#ffffff', '#e8f4ff', '#ffd36b'], 30, 3.4, 2, 30);
          G.effects.push(new BeastWave(this.x + 18, this.ground, 1, s, cols), new BeastWave(this.x - 18, this.ground, -1, s, cols));
          if (this.phase === 2) G.effects.push(new BeastWave(this.x + 18, this.ground, 1, s * 0.6, cols), new BeastWave(this.x - 18, this.ground, -1, s * 0.6, cols));
          this.go('rec', this.sp(52));
        } else if (--this.mt <= 0) this.go('rec', 20);
        break;
      default: this.mode = 'walk';
    }
  }
  pick(d) {
    const r = Math.random();
    if (d < 90) return r < 0.35 ? this.go('antlerWind', this.sp(22)) : r < 0.6 ? this.go('gallopWind', this.sp(32)) : r < 0.8 ? this.go('stompWind', this.sp(44)) : this.go('boltWind', this.sp(36));
    if (r < 0.35) return this.go('gallopWind', this.sp(32));
    if (r < 0.65) return this.go('boltWind', this.sp(36));
    if (r < 0.85) return this.go('stompWind', this.sp(44));
    return this.go('antlerWind', this.sp(22));
  }
  drawBody(ctx, x, white) {
    const m = this.mode, spd = Math.abs(this.vx);
    this.gait += 0.12 + spd * 0.14;
    if (!white && this.phase === 2) {
      softGlow(ctx, x, this.y - 40, 50, '255,214,110', 0.22 + Math.sin(this.t * 0.1) * 0.06);
    }
    const o = { white, t: this.t, rage: this.phase === 2, gait: this.gait, move: this.stagger <= 0, kneel: this.stagger > 0, head: 0, headY: 0 };
    if (m === 'antlerWind') { o.headY = 8; o.head = -3; }
    if (m === 'antler') { o.headY = this.mt > 8 ? -6 : 2; o.head = 5; }
    if (m === 'boltWind') o.headY = -4;
    const jx = m && m.endsWith('Wind') && (this.t >> 1) % 2 ? 1 : 0;
    drawHirsch(ctx, x + jx, this.y, this.facing, o);
  }
}

// ---------- Quest, Teil 14 ----------
const WK3_QUESTS = {
  wk14: { line: 'wukong', part: 14, from: 'npc', name: 'Drei Bestien',
    desc: 'Drei Bestien tragen die Rüstung des Affenkönigs. Das Nashorn weidet rechts vom Gao-Hof, der Falke kreist über der Affenspitze, der Hirsch läuft rechts vom Wolkenfels über die Wolken.',
    goals: [{ t: 'beast', n: 3, text: 'Besiege die drei Bestien' },
      { t: 'craft', text: 'Lass Schmied Tetsu in Kirihara die Rüstung des Affenkönigs schmieden' },
      { t: 'wear', text: 'Leg die Rüstung des Affenkönigs an' }],
    reward: { xp: 3000, pts: 2 },
    intro: [[BUDDHA, 'Das Nashorn mit dem goldenen Panzer weidet rechts vom Gao-Hof. Es trägt das Kettenhemd.'],
      [BUDDHA, 'Der Falke mit den brennenden Flügeln kreist hoch über der Affenspitze. Er trägt die Kappe aus Phönixfedern.'],
      [BUDDHA, 'Und der Hirsch, der durch die Luft läuft, grast rechts vom Wolkenfels. Er trägt die Stiefel.'],
      [BUDDHA, 'Bring die drei Teile zu einem guten Schmied. Mit etwas Affenhaar und Eisen wird wieder eine Rüstung daraus.']],
    outro: [[null, 'Die Rüstung sitzt, als wäre sie für mich gemacht. Die Kappe kitzelt ein bisschen.'],
      [null, 'Irgendwo tief unten im Dschungel brummt etwas. Ganz leise, wie eine Glocke unter Wasser.']] },
};
for (const id in WK3_QUESTS) { const Q = WK3_QUESTS[id]; Q.id = id; if (!Q.reward.mon) Q.reward.mon = Math.max(30, Math.round(Q.reward.xp / 3 / 5) * 5); QUESTS[id] = Q; }
for (const Q of Object.values(QUESTS).filter(o => o.line === 'wukong')) {
  Q.total = Object.values(QUESTS).filter(o => o.line === 'wukong').length;
  const nx = Object.values(QUESTS).find(o => o.line === 'wukong' && o.part === Q.part + 1);
  Q.next = nx ? nx.id : undefined;
}
for (const [id, name, tier, how, ok] of [
  ['nashornbrecher', 'Nashornbrecher', 's', 'Das Goldpanzer-Nashorn besiegt.', () => titleStat('nashorn') >= 1],
  ['federfaenger', 'Federfänger', 's', 'Den Feuerfalken besiegt.', () => titleStat('feuerfalke') >= 1],
  ['wolkenjaeger', 'Wolkenjäger', 's', 'Den Wolkenhirsch besiegt.', () => titleStat('wolkenhirsch') >= 1],
  ['koenigsruestung', 'Im Gewand des Königs', 'e', 'Die Rüstung des Affenkönigs geschmiedet.', () => Items.owns('affenruestung')],
]) TITLES.push({ id, name, tier, how, ok, col: TITLE_TIERS[tier].col });

// ---------- Ablauf ----------
const Bestien = {
  beaten() { const D = Wukong.data(); return Object.keys(BEASTS).filter(k => D.beasts && D.beasts[k]).length; },
  load(id) {
    const W = Explore.world();
    for (const [kind, B] of Object.entries(BEASTS)) {
      if (B.room !== id || W.dead['boss:' + kind] > W.time) continue;
      const b = B.make(B.pos[0] * TILE + 8, B.pos[1] * TILE); b.facing = -1; b.spawnKey = 'boss:' + kind;
      G.enemies.push(b); Explore.boss = b;
    }
  },
  won(b) {
    if (!Explore.active) return;
    const D = Wukong.data(), B = BEASTS[b.kind], r = (a, z) => a + Math.floor(Math.random() * (z - a + 1));
    if (!D.beasts) D.beasts = {};
    if (!D.beasts[b.kind]) {
      D.beasts[b.kind] = true;
      Items.gain(B.part, 1, true);
      G.msg = { text: MATERIALS[B.part].name.toUpperCase(), sub: 'EIN TEIL DER RÜSTUNG DES AFFENKÖNIGS', t: 240 };
      Items.note(MATERIALS[B.part].name, MATERIALS[B.part].col, true);
      Quests.on('beast');
    }
    Items.gain('affenhaar', r(3, 6)); Traits.addMon(r(120, 200));
    if (Math.random() < 0.5) Items.gain('eisenerz', r(1, 2));
    Quests.on('boss', { id: b.kind });
    Save.write();
  },
  update() {
    const W = Explore.world(), A = Quests.data.act;
    if (Quests.done('wk13') && !W.keys.includes('bestien')) { W.keys.push('bestien'); Save.write(); }
    if (Quests.done('wk13') && !Quests.known('wk14') && !Story.talking) Quests.start('wk14');
    const s = A.wk14; if (!s || Story.talking) return;
    const g = QUESTS.wk14.goals[s.g];
    if (g.t === 'beast') { const n = this.beaten(); if (n > s.n) s.n = n; if (s.n >= 3) Quests.advance('wk14'); }
    else if (g.t === 'craft' && Items.owns('affenruestung')) Quests.advance('wk14');
    else if (g.t === 'wear' && G.player.look.armor === 'affenruestung') Quests.advance('wk14');
  },
};
Explore.hooks.push(Bestien);
