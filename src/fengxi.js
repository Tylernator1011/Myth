'use strict';
// ============================================================
//  Fengxi – der gierige Riesenkeiler vom Maulbeerhain (Boss)
//  Phase 1: Ansturm, Hauerhieb, Erdstampfer, Sprung, Flammenmähne, Gieriger Schlund
//  Phase 2 (unter 50 %): Raserei mit dunklem Rauch, schneller, doppelter Ansturm, Rauchsäulen
//  Besiegt man ihn, erhält man den Skill-Tree „Fengxi“ (falls ein Platz frei ist).
// ============================================================

// ---------- Zeichnung (auch für die Verwandlung des Spielers) ----------
//  o: { white, rage, open, rear, low, t }
function drawFengxi(ctx, x, y, f, o = {}) {
  const t = o.t || 0, W = o.white, c = col => W || col;
  const B = c('#4f9a7a'), D = c('#2f6a52'), L = c('#8fd0b0'), HOOF = c('#a85a5a');
  const lift = o.rear ? -9 : o.low ? 3 : 0;                    // Vorderteil hoch (Aufbäumen) oder tief (Ansturm)
  const step = (t >> 3) % 2;
  // dunkler Rauch der Raserei
  if (o.rage && !W) {
    ctx.globalAlpha = 0.45;
    for (let i = 0; i < 7; i++) {
      const a = t * 0.05 + i * 0.9, r = 34 + Math.sin(t * 0.07 + i) * 6;
      vbox(ctx, x + Math.cos(a) * r - 6, y - 26 + Math.sin(a) * r * 0.7 - 6, 12, 12, i % 2 ? '#1a2a4a' : '#24345a', 0);
    }
    ctx.globalAlpha = 1;
  }
  // Schwanz aus Rauch
  boxF(ctx, x, y, f, -36, -40 + (t >> 4) % 2, 4, 9, D);
  boxF(ctx, x, y, f, -38, -45, 4, 5, D);
  // Beine (hinten / vorne)
  boxF(ctx, x, y, f, -26, -12, 7, 12 - step, D, 1); boxF(ctx, x, y, f, -14, -12, 7, 12 - (1 - step), B, 1);
  boxF(ctx, x, y, f, 8, -12 + Math.min(0, lift), 7, 12 - (1 - step), D, 1); boxF(ctx, x, y, f, 18, -12 + Math.min(0, lift), 7, 12 - step, B, 1);
  for (const dx of [-26, -14]) boxF(ctx, x, y, f, dx, -3, 7, 3, HOOF, 0);
  for (const dx of [8, 18]) boxF(ctx, x, y, f, dx, -3 + Math.min(0, lift), 7, 3, HOOF, 0);
  // Rumpf mit Buckel
  boxF(ctx, x, y, f, -30, -38, 52, 27, B, 3);
  boxF(ctx, x, y, f, -24, -45, 34, 8, B, 2);
  boxF(ctx, x, y, f, -26, -16, 44, 5, L, 0);                     // Bauch
  for (const [dx, dy, w, h] of [[-22, -34, 6, 4], [-12, -28, 5, 5], [-4, -36, 4, 3], [-18, -22, 4, 3], [6, -30, 5, 4]]) boxF(ctx, x, y, f, dx, dy, w, h, D, 0);
  // Flammenmähne über dem Nacken
  if (!W) {
    const fl = (t >> 2) % 3;
    for (let i = 0; i < 6; i++) {
      const h = 8 + ((i * 5 + fl * 3) % 7) + (o.rage ? 4 : 0);
      boxF(ctx, x, y, f, -10 + i * 4, -44 - h + lift * 0.5, 4, h, i % 2 ? '#ff7a2a' : '#ffb347', 0);
    }
    boxF(ctx, x, y, f, -8, -47 + lift * 0.5, 22, 4, '#d8402a', 0);
  }
  // Schulterpanzer mit Dornen
  boxF(ctx, x, y, f, 2, -40 + lift, 16, 12, c('#c8ccd4'), 2);
  boxF(ctx, x, y, f, 4, -36 + lift, 12, 2, c('#e8b43a'), 0);
  boxF(ctx, x, y, f, 5, -47 + lift, 3, 7, c('#eef0f4'), 1); boxF(ctx, x, y, f, 12, -46 + lift, 3, 6, c('#eef0f4'), 1);
  // Kopf
  const hy = lift;
  boxF(ctx, x, y, f, 18, -38 + hy, 20, 22, B, 3);
  boxF(ctx, x, y, f, 17, -43 + hy, 6, 6, D, 1);                  // Ohr
  boxF(ctx, x, y, f, 20, -36 + hy, 16, 3, D, 0);                 // Stirnwulst
  boxF(ctx, x, y, f, 21, -39 + hy, 12, 2, c('#e8b43a'), 0);      // goldene Zeichnung
  boxF(ctx, x, y, f, 27, -32 + hy, 5, 4, c(o.rage ? '#fff27a' : '#ffd36b'), 0);
  boxF(ctx, x, y, f, 29, -31 + hy, 2, 2, c('#1a1408'), 0);
  // Rüssel
  boxF(ctx, x, y, f, 35, -27 + hy, 8, 10, c('#3a5a50'), 2);
  boxF(ctx, x, y, f, 40, -23 + hy, 2, 2, c('#1a2a24'), 0); boxF(ctx, x, y, f, 40, -19 + hy, 2, 2, c('#1a2a24'), 0);
  // Maul (offen: Schlund mit Zähnen)
  if (o.open) {
    boxF(ctx, x, y, f, 24, -17 + hy, 16, 9, c('#5a0e1c'), 0);
    for (let i = 0; i < 4; i++) { boxF(ctx, x, y, f, 25 + i * 4, -17 + hy, 2, 3, c('#ffffff'), 0); boxF(ctx, x, y, f, 26 + i * 4, -11 + hy, 2, 3, c('#ffffff'), 0); }
  } else boxF(ctx, x, y, f, 24, -16 + hy, 14, 2, c('#1a2a24'), 0);
  // Hauer: gebogen nach vorn und oben, Spitzen rötlich
  const T1 = c('#f0e4d0'), T2 = c('#e8d8c0'), T3 = c('#d88a7a');
  boxF(ctx, x, y, f, 34, -14 + hy, 5, 4, T1, 1); boxF(ctx, x, y, f, 38, -18 + hy, 5, 5, T2, 1);
  boxF(ctx, x, y, f, 42, -25 + hy, 4, 7, T2, 1); boxF(ctx, x, y, f, 43, -30 + hy, 3, 5, T3, 0);
  boxF(ctx, x, y, f, 22, -13 + hy, 4, 3, T1, 0); boxF(ctx, x, y, f, 19, -17 + hy, 4, 4, T2, 0); boxF(ctx, x, y, f, 18, -22 + hy, 3, 5, T3, 0);
}

// ---------- Bodenwelle (auf beliebiger Höhe) ----------
class FengWave {
  constructor(x, y, dir, spd) { Object.assign(this, { x, y, dir, spd, t: 0, done: false, hit: false }); }
  onParry() { this.done = true; }
  update() {
    this.t++; this.x += this.dir * this.spd;
    const P = G.player;
    if (!this.hit && Math.abs(P.x - this.x) < 9 && P.y > this.y - 16 && P.y <= this.y + 2) { if (P.hurt(9, this.dir * 2.5, -3.5, this)) this.hit = true; }
    if (this.t > 140 || solidAt(this.x + this.dir * 8, this.y - 6) || !solidAt(this.x, this.y + 4)) this.done = true;
  }
  draw(ctx) {
    const h = 8 + ((this.t * 3) % 9);
    vbox(ctx, this.x - 4, this.y - h, 8, h, '#2f6a52', 2);
    vbox(ctx, this.x - this.dir * 9 - 3, this.y - h + 4, 6, h - 4, '#4f9a7a', 1);
    ctx.fillStyle = '#8fd0b0'; ctx.fillRect(Math.round(this.x) - 1, this.y - h - 2, 2, 2);
  }
}

// ---------- Feuerballen aus der Mähne: fliegen im Bogen, brennen am Boden weiter ----------
class FengFire {
  constructor(x, y, vx, vy) { Object.assign(this, { x, y, vx, vy, t: 0, done: false, patch: 0 }); }
  onParry() { this.done = true; FX.burst(this.x, this.y, ['#ffb347', '#ffffff'], 8, 1.6, 1, 12, 0); }
  update() {
    this.t++;
    const P = G.player;
    if (this.patch) {                                            // brennt am Boden
      if (--this.patch <= 0) this.done = true;
      if (Math.abs(P.x - this.x) < 10 && P.y > this.y - 12 && P.y <= this.y + 2) P.hurt(5, Math.sign(P.x - this.x) || 1, -2.5, this);
      if (this.t % 4 === 0) FX.burst(this.x + (Math.random() * 12 - 6), this.y - 2, ['#ff7a2a', '#ffb347'], 1, 0.4, 1, 14, -0.04);
      return;
    }
    this.vy += 0.18; this.x += this.vx; this.y += this.vy;
    if (Math.abs(P.x - this.x) < P.w / 2 + 4 && this.y > P.y - P.h - 2 && this.y < P.y + 2) { if (P.hurt(8, Math.sign(this.vx) * 2, -2.5, this)) { this.done = true; return; } }
    if (solidAt(this.x, this.y + 3)) {
      this.y = Math.floor((this.y + 3) / TILE) * TILE; this.patch = 90;
      FX.burst(this.x, this.y - 3, ['#ff7a2a', '#ffb347', '#ffffff'], 8, 1.6, 1, 14, 0);
    }
    if (this.t > 240 || this.x < 0 || this.x > LEVEL.w) this.done = true;
  }
  draw(ctx) {
    if (this.patch) {
      const a = Math.min(1, this.patch / 20);
      ctx.globalAlpha = a;
      for (let i = -1; i <= 1; i++) vbox(ctx, this.x + i * 5 - 2, this.y - 5 - ((this.t + i * 3) >> 2) % 3, 4, 5 + ((this.t + i * 3) >> 2) % 3, i ? '#ff7a2a' : '#ffb347', 0);
      ctx.globalAlpha = 1;
      return;
    }
    vbox(ctx, this.x - 3, this.y - 3, 6, 6, '#ff7a2a', 1);
    ctx.fillStyle = '#fff2b0'; ctx.fillRect(Math.round(this.x) - 1, Math.round(this.y) - 1, 2, 2);
  }
}

// ---------- Rauchsäule (Phase 2): erst ein dunkler Fleck am Boden, dann bricht sie hervor ----------
class SmokePillar {
  constructor(x, y) { Object.assign(this, { x, y, t: 0, done: false, hit: false }); }
  onParry() { this.hit = true; }
  update() {
    this.t++;
    if (this.t >= 40 && this.t < 62 && !this.hit) {
      const P = G.player;
      if (Math.abs(P.x - this.x) < 13 && P.y > this.y - 74 && P.y <= this.y + 2) { if (P.hurt(10, Math.sign(P.x - this.x) || 1, -5, this)) this.hit = true; }
    }
    if (this.t === 40) { G.shake = Math.max(G.shake, 3); FX.burst(this.x, this.y - 6, ['#1a2a4a', '#4a5a8a'], 10, 2, 2, 20, -0.05); }
    if (this.t > 70) this.done = true;
  }
  draw(ctx) {
    if (this.t < 40) {
      if ((this.t >> 2) % 2) { ctx.fillStyle = 'rgba(26,42,74,0.75)'; ctx.fillRect(Math.round(this.x) - 12, this.y - 2, 24, 2); }
      ctx.fillStyle = '#ff5a5a'; if (this.t > 26 && (this.t >> 1) % 2) ctx.fillRect(Math.round(this.x) - 1, this.y - 6, 2, 2);
      return;
    }
    const k = this.t < 46 ? (this.t - 40) / 6 : this.t > 58 ? Math.max(0, (70 - this.t) / 12) : 1, h = Math.round(74 * k);
    ctx.globalAlpha = 0.85;
    vbox(ctx, this.x - 9, this.y - h, 18, h, '#1a2a4a', 0);
    vbox(ctx, this.x - 5, this.y - h - 4, 10, h, '#2a3a6a', 0);
    ctx.globalAlpha = 1;
  }
}

// ---------- der Boss ----------
class FengxiBoss extends Enemy {
  constructor(x, y) {
    super(x, y);
    Object.assign(this, { kind: 'fengxi', boss: true, name: 'Fengxi', w: 50, h: 44, hp: 600, maxHp: 600, kbMul: 0.3,
      grabbable: false, cd: 60, poise: 0, poiseMax: 70, stagger: 0, phase: 1, active: false, intro: 0,
      colors: ['#4f9a7a', '#2f6a52', '#ff7a2a', '#f0e4d0'] });
  }
  update() { if (this.stagger > 0 && --this.stagger === 0) { this.mode = 'walk'; this.cd = 30; } super.update(); }
  breakPoise(t = 140) {
    this.poise = 0; this.stagger = t; this.mode = 'kneel'; this.hitDone = true; this.vx = 0;
    G.shake = Math.max(G.shake, 6);
    FX.burst(this.x, this.y - 40, ['#ffd36b', '#ffffff'], 20, 2.6, 2, 24, 0);
    FX.num(this.x, this.y - this.h - 14, 'BETÄUBT', '#ffd36b');
  }
  sp(n) { return Math.round(n * (this.phase === 2 ? 0.8 : 1)); }
  go(mode, mt) { this.mode = mode; this.mt = mt; this.hitDone = false; this.done1 = false; }
  ai() {
    const P = this.player;
    if (this.stagger > 0) { this.vx *= 0.8; return; }
    if (!this.active) {
      this.vx *= 0.8;
      if (Math.abs(P.x - this.x) < 300 && Math.abs(P.y - this.y) < 120 && P.state !== 'dead') {
        this.active = true; this.facePlayer(); this.go('roar', 80);
        G.msg = { text: 'FENGXI', sub: 'DER GIERIGE KEILER VOM MAULBEERHAIN', t: 170 };
      }
      return;
    }
    if (P.state === 'dead') { this.vx *= 0.8; this.mode = 'walk'; return; }
    if (this.cd > 0) this.cd--;
    const front = (P.x - this.x) * this.facing;
    switch (this.mode) {
      case 'walk': {
        const d = this.facePlayer();
        if (this.phase === 1 && this.hp < this.maxHp * 0.5) { this.phase = 2; this.vx = 0; this.go('roar', 80); break; }
        if (this.cd <= 0) { this.pick(d); break; }
        if (d > 70) this.vx += (this.facing * (this.phase === 2 ? 0.95 : 0.7) - this.vx) * 0.08; else this.vx *= 0.8;
        break;
      }
      // Gebrüll (Kampfbeginn und Phase 2)
      case 'roar':
        this.vx = 0;
        if (this.mt === 60) { G.shake = 10; FX.burst(this.x + this.facing * 30, this.y - 30, ['#ffffff', '#ff7a2a'], 20, 3, 1, 20, 0);
          if (this.phase === 2) G.msg = { text: 'RASEREI', sub: 'FENGXI VERSINKT IN DUNKLEM RAUCH', t: 140 }; }
        if (--this.mt <= 0) { this.mode = 'walk'; this.cd = 30; }
        break;
      // Hauerhieb: kurz und hoch
      case 'tuskWind': this.vx *= 0.8; if (--this.mt <= 0) this.go('tusk', 12); break;
      case 'tusk':
        if (this.mt === 12) { this.vx = this.facing * 3; G.shake = Math.max(G.shake, 3); }
        this.vx *= 0.85;
        this.attackBox(14, -50, 50, 50, 12, 3, -6.5);
        if (--this.mt <= 0) this.go('rec', this.sp(34));
        break;
      // Erdstampfer: aufbäumen, Bodenwellen in beide Richtungen
      case 'stompWind': this.vx *= 0.8; if (--this.mt <= 0) this.go('stomp', 12); break;
      case 'stomp':
        if (!this.done1) {
          this.done1 = true; G.shake = 9; G.hitstop = Math.max(G.hitstop, 4);
          const x0 = this.x + this.facing * 30, s = this.phase === 2 ? 3.6 : 3;
          FX.burst(x0, this.y, ['#8fd0b0', '#2f6a52', '#c9b9a6'], 24, 3, 2, 28);
          G.effects.push(new FengWave(x0, this.y, 1, s), new FengWave(x0, this.y, -1, s));
          if (this.phase === 2) G.effects.push(new FengWave(this.x - this.facing * 30, this.y, -this.facing, s * 0.8));
        }
        this.attackBox(10, -40, 44, 40, 11, 3, -4);
        if (--this.mt <= 0) this.go('rec', this.sp(40));
        break;
      // Ansturm: läuft gegen die Wand → betäubt; in Phase 2 dreht er einmal um
      case 'chargeWind':
        this.vx *= 0.7;
        if (this.mt % 8 === 0) FX.dust(this.x - this.facing * 20, this.y, 4);
        if (--this.mt <= 0) { this.facePlayer(); this.go('charge', 110); this.wall = 0; }
        break;
      case 'charge':
        this.vx = this.facing * (this.phase === 2 ? 6.4 : 5.6);
        if (this.t % 3 === 0) FX.dust(this.x - this.facing * 24, this.y, 2);
        this.attackBox(-24, -46, 64, 46, 12, 5, -4);
        if (this.wall === this.facing) {
          G.shake = 10; this.vx = -this.facing * 2; this.second = false;
          FX.burst(this.x + this.facing * 30, this.y - 30, ['#ffffff', '#c9b9a6'], 20, 3, 2, 26);
          this.breakPoise(130);
        } else if (--this.mt <= 0 || front < -110) {
          if (this.phase === 2 && !this.second) { this.second = true; this.facing = -this.facing; this.go('chargeWind', 18); }
          else { this.second = false; this.go('rec', 36); }
        }
        break;
      // Sprung: landet dort, wo der Spieler stand
      case 'leapWind': this.vx *= 0.7; if (--this.mt <= 0) { this.facePlayer(); this.vx = clamp((P.x - this.x) / 42, -4.5, 4.5); this.vy = -7.6; this.onGround = false; this.go('leap', 120); } break;
      case 'leap':
        if (this.mt < 112 && this.onGround) {
          G.shake = 10; G.hitstop = Math.max(G.hitstop, 4); this.vx = 0;
          FX.burst(this.x, this.y, ['#8fd0b0', '#2f6a52', '#c9b9a6'], 30, 3.4, 2, 30);
          G.effects.push(new FengWave(this.x + 26, this.y, 1, 3.2), new FengWave(this.x - 26, this.y, -1, 3.2));
          this.hitDone = false; this.attackBox(-40, -30, 80, 30, 13, 3, -5);
          this.go('rec', this.sp(44));
        } else if (--this.mt <= 0) this.go('rec', 20);
        break;
      // Flammenmähne: Feuerballen im Bogen
      case 'maneWind': this.vx *= 0.8; if (this.mt % 4 === 0) FX.burst(this.x + this.facing * 4, this.y - 56, ['#ff7a2a', '#ffb347'], 2, 1, 1, 14, -0.05); if (--this.mt <= 0) this.go('mane', 34); break;
      case 'mane': {
        this.vx *= 0.8;
        const n = this.phase === 2 ? 5 : 3;
        if (this.mt % Math.floor(34 / n) === 0 && this.mt > 0) {
          const dist = clamp(Math.abs(P.x - this.x), 40, 220), k = (this.mt / 34) * 0.6 + 0.7;
          G.effects.push(new FengFire(this.x + this.facing * 4, this.y - 56, this.facing * dist / 38 * k, -5 - Math.random()));
        }
        if (--this.mt <= 0) this.go('rec', this.sp(36));
        break;
      }
      // Gieriger Schlund: saugt den Spieler an, beißt zu und heilt sich dabei
      case 'inhaleWind': this.vx *= 0.8; if (--this.mt <= 0) this.go('inhale', 90); break;
      case 'inhale':
        this.vx = 0;
        if (front > 0 && front < 240 && Math.abs(P.y - this.y) < 60 && P.state !== 'dead') {
          const pull = this.phase === 2 ? 1.7 : 1.35;
          P.x -= this.facing * pull;
          if (this.t % 3 === 0) FX.burst(P.x + this.facing * 10, P.y - 20 + Math.random() * 20, ['#c8f0e0', '#ffffff'], 1, 0.6, 1, 12, 0);
        }
        if (front > 0 && front < 62 && Math.abs(P.y - this.y) < 40) { this.go('bite', 14); break; }
        if (--this.mt <= 0) this.go('rec', 30);
        break;
      case 'bite':
        if (this.mt === 14) G.shake = Math.max(G.shake, 6);
        if (!this.hitDone) {
          this.attackBox(10, -40, 46, 40, 16, 2, -3);
          if (this.hitDone) { const heal = 20; this.hp = Math.min(this.maxHp, this.hp + heal); FX.num(this.x, this.y - this.h - 10, '+' + heal, '#7dff9a'); }
        }
        if (--this.mt <= 0) this.go('rec', this.sp(40));
        break;
      // Rauchsäulen (Phase 2)
      case 'smokeWind': this.vx *= 0.8; if (--this.mt <= 0) {
        for (const dx of [0, -64, 64]) {
          const x = clamp(P.x + dx, 24, LEVEL.w - 24);
          G.effects.push(new SmokePillar(x, this.y));
        }
        this.go('rec', 50);
      } break;
      case 'rec': this.vx *= 0.8; if (--this.mt <= 0) { this.mode = 'walk'; this.cd = this.phase === 2 ? 22 : 38; } break;
      default: this.mode = 'walk';
    }
  }
  pick(d) {
    const r = Math.random(), p2 = this.phase === 2;
    if (p2 && r < 0.16) return this.go('smokeWind', 30);
    if (d < 80) {
      if (r < 0.45) return this.go('tuskWind', this.sp(26));
      if (r < 0.75) return this.go('stompWind', this.sp(32));
      return this.go('maneWind', this.sp(30));
    }
    if (d < 220) {
      if (r < 0.32) return this.go('chargeWind', this.sp(42));
      if (r < 0.52) return this.go('leapWind', this.sp(26));
      if (r < 0.74) return this.go('maneWind', this.sp(30));
      return this.go('inhaleWind', this.sp(24));
    }
    return r < 0.55 ? this.go('chargeWind', this.sp(42)) : this.go('leapWind', this.sp(26));
  }
  die() {
    super.die();
    FX.burst(this.x, this.y - 30, ['#8fd0b0', '#ff7a2a', '#ffffff', '#1a2a4a'], 70, 4, 2, 60);
    G.shake = 14; G.hitstop = 20;
    G.effects = G.effects.filter(e => !(e instanceof FengWave || e instanceof FengFire || e instanceof SmokePillar));
    if (!Skills.unlocked('fengxi')) Skills.discover('fengxi');
  }
  drawBody(ctx, x, white) {
    const m = this.mode;
    drawFengxi(ctx, x, this.y, this.facing, {
      white, t: this.t, rage: this.phase === 2,
      rear: m === 'stompWind' || m === 'roar', low: m === 'chargeWind' || m === 'charge' || m === 'tuskWind',
      open: m === 'inhale' || m === 'bite' || m === 'roar' || m === 'inhaleWind' });
    const warn = ['tuskWind', 'stompWind', 'chargeWind', 'leapWind', 'maneWind', 'inhaleWind', 'smokeWind'].includes(m);
    if (!white && warn && (this.t >> 2) % 2) pixelText(ctx, '!', x, this.y - this.h - 22, '#ff3b3b', 'center', 16);
    if (!white && this.stagger > 0 && (this.t >> 3) % 2) pixelText(ctx, '*', x + this.facing * 26, this.y - this.h - 6, '#ffd36b', 'center');
  }
  draw(ctx) {
    const sx = this.hitstun > 0 && G.hitstop > 0 ? (G.frame % 2 ? 1 : -1) : 0;
    this.drawBody(ctx, this.x + sx, this.flash > 0 ? '#ffffff' : null);
  }
}

// Lebensbalken unten im Bild (wie beim Kommandanten)
function drawBossBar(ctx, b, title) {
  // rechts unten, damit die Technik-Plätze links frei bleiben
  const w = 186, x = VW - 8 - w, y = VH - 16;
  pixelText(ctx, title, x + w / 2, y - 12, b.phase === 2 ? '#9fb0ff' : '#8fd0b0', 'center');
  ctx.fillStyle = '#1a0f24'; ctx.fillRect(x - 1, y - 1, w + 2, 8);
  vbox(ctx, x, y, w, 6, '#1a3a2e', 0);
  vbox(ctx, x, y, Math.max(0, Math.round(w * b.hp / b.maxHp)), 6, b.phase === 2 ? '#4a5aa8' : '#3fa37a', 0);
  ctx.fillStyle = b.stagger > 0 ? '#ffd36b' : '#c9a24a';
  ctx.fillRect(x, y + 6, Math.round(w * (b.stagger > 0 ? 1 : b.poise / b.poiseMax)), 1);
}
