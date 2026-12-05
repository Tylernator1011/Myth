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
  // Haltung: entweder fertig vom Boss (o.p) oder aus den einfachen Schaltern (Verwandlung des Spielers)
  const p = o.p || { lift: o.rear ? -9 : o.low ? 3 : 0, crouch: 0, head: o.low ? 2 : 0, jaw: o.open ? 1 : 0,
    gait: t * 0.2, move: t ? 1 : 0, air: 0, mane: 1, puff: 0, kneel: 0, bob: 0 };
  const lift = Math.round(p.lift), cr = Math.round(p.crouch + p.bob), hx = Math.round(p.head);
  const by = cr;                                               // ganzer Körper tiefer (Ducken, Atmen)
  const pitch = k => Math.round(lift * k);                      // Vorderteil hoch/runter, hinten fest
  // dunkler Rauch der Raserei
  if (o.rage && !W) {
    ctx.globalAlpha = 0.45;
    for (let i = 0; i < 7; i++) {
      const a = t * 0.05 + i * 0.9, r = 34 + Math.sin(t * 0.07 + i) * 6;
      vbox(ctx, x + Math.cos(a) * r - 6, y - 26 + Math.sin(a) * r * 0.7 - 6, 12, 12, i % 2 ? '#1a2a4a' : '#24345a', 0);
    }
    ctx.globalAlpha = 1;
  }
  // Schwanz aus Rauch: wedelt beim Laufen und in Raserei
  const wag = Math.round(Math.sin(p.gait * 2 + t * 0.08) * (p.move ? 2 : 1) + (o.rage ? Math.sin(t * 0.3) : 0));
  boxF(ctx, x, y, f, -36, -40 + by + wag, 4, 9, D);
  boxF(ctx, x, y, f, -38 - Math.abs(wag), -45 + by + wag * 2, 4, 5, D);
  // Beine: Gangzyklus, Hufe heben sich; in der Luft angezogen; betäubt knicken die Vorderbeine ein
  const legs = [[-26, 0, D, 0], [-14, Math.PI, B, 0], [8, Math.PI, D, 1], [18, 0, B, 1]];
  for (const [dx, off, col, front] of legs) {
    const ph = p.gait + off, amp = p.move ? 3 : 0;
    let sw = Math.round(Math.sin(ph) * amp), up = p.move ? Math.round(Math.max(0, Math.cos(ph)) * 3) : 0;
    let top = -12 + by + (front ? pitch(0.9) : 0), foot = -up;
    if (p.air) { sw = front ? 4 : -4; foot = -4 - Math.round(Math.abs(p.air) * 2); }
    if (front && lift < 0) { foot = Math.min(foot, top + 12 + Math.round(lift * 0.4)); sw = 3 + Math.round(Math.sin(t * 0.4 + off) * 2); }  // aufgebäumt: Vorderhufe in der Luft
    if (front && p.kneel) { top = -6; foot = 0; sw = 6; }                                                // eingeknickt
    if (front && p.paw && dx === 18) { const k = Math.sin(t * 0.35); sw = Math.round(k * 5); foot = -Math.round(Math.max(0, k) * 4); }   // scharrt mit dem Huf
    const h = Math.max(3, foot - top);
    boxF(ctx, x, y, f, dx, top, 7, Math.max(3, Math.round(h * 0.5)), col, 1);
    boxF(ctx, x, y, f, dx + Math.round(sw * 0.6), top + Math.round(h * 0.45), 7, Math.max(2, h - Math.round(h * 0.45) - 3), col, 1);
    boxF(ctx, x, y, f, dx + sw, foot - 3, 7, 3, HOOF, 0);
  }
  // Rumpf mit Buckel, in Scheiben, damit er sich nach vorn neigen kann
  const puff = Math.round(p.puff * 3);
  for (let i = 0; i < 4; i++) {
    const sx = -30 + i * 13, dy = pitch(i * 0.22) + by;
    boxF(ctx, x, y, f, sx, -38 + dy - puff, i === 3 ? 13 : 14, 27 + puff * 2, B, i === 0 || i === 3 ? 3 : 2);
  }
  boxF(ctx, x, y, f, -24, -45 + pitch(0.2) + by - puff, 34, 8, B, 2);
  for (let i = 0; i < 4; i++) boxF(ctx, x, y, f, -26 + i * 11, -16 + pitch(i * 0.22) + by + puff, 11, 5 + Math.round(p.puff * 2), L, 0);   // Bauch
  for (const [dx, dy, w, h] of [[-22, -34, 6, 4], [-12, -28, 5, 5], [-4, -36, 4, 3], [-18, -22, 4, 3], [6, -30, 5, 4]])
    boxF(ctx, x, y, f, dx, dy + pitch((dx + 30) / 60) + by, w, h, D, 0);
  // Flammenmähne über dem Nacken: flackert, lodert beim Feuern und in Raserei
  if (!W) {
    const fl = (t >> 2) % 3, mp = p.mane || 1;
    for (let i = 0; i < 6; i++) {
      const h = Math.round((8 + ((i * 5 + fl * 3) % 7) + (o.rage ? 4 : 0)) * mp + Math.sin(t * 0.25 + i) * 1.5);
      boxF(ctx, x, y, f, -10 + i * 4, -44 - h + pitch(0.5 + i * 0.05) + by, 4, h, i % 2 ? '#ff7a2a' : '#ffb347', 0);
      if (mp > 1.2 && (t + i * 3) % 6 < 3) boxF(ctx, x, y, f, -9 + i * 4, -46 - h + pitch(0.5) + by, 2, 2, '#fff2b0', 0);
    }
    boxF(ctx, x, y, f, -8, -47 + pitch(0.5) + by, 22, 4, '#d8402a', 0);
  }
  // Schulterpanzer mit Dornen
  const sy = pitch(0.75) + by;
  boxF(ctx, x, y, f, 2, -40 + sy, 16, 12, c('#c8ccd4'), 2);
  boxF(ctx, x, y, f, 4, -36 + sy, 12, 2, c('#e8b43a'), 0);
  boxF(ctx, x, y, f, 5, -47 + sy, 3, 7, c('#eef0f4'), 1); boxF(ctx, x, y, f, 12, -46 + sy, 3, 6, c('#eef0f4'), 1);
  // Kopf: folgt der Neigung, stößt beim Hauerhieb vor, hängt betäubt herab
  const hy = lift + by + (p.kneel ? 4 : 0) + Math.round(p.headY || 0), X = hx;
  const ear = (t % 140) < 6 ? -2 : 0;
  boxF(ctx, x, y, f, 18 + X, -38 + hy, 20, 22, B, 3);
  boxF(ctx, x, y, f, 17 + X, -43 + hy + ear, 6, 6 - ear, D, 1);           // Ohr (zuckt ab und zu)
  boxF(ctx, x, y, f, 20 + X, -36 + hy, 16, 3, D, 0);                       // Stirnwulst
  boxF(ctx, x, y, f, 21 + X, -39 + hy, 12, 2, c('#e8b43a'), 0);            // goldene Zeichnung
  const blink = !o.rage && !p.kneel && (t % 200) < 5;
  if (p.kneel) {                                                          // benommen: Kreuzaugen
    boxF(ctx, x, y, f, 27 + X, -32 + hy, 5, 4, c('#c9b9a6'), 0);
    boxF(ctx, x, y, f, 28 + X, -31 + hy, 1, 1, c('#1a1408'), 0); boxF(ctx, x, y, f, 30 + X, -29 + hy, 1, 1, c('#1a1408'), 0);
    boxF(ctx, x, y, f, 30 + X, -31 + hy, 1, 1, c('#1a1408'), 0); boxF(ctx, x, y, f, 28 + X, -29 + hy, 1, 1, c('#1a1408'), 0);
  } else if (blink) boxF(ctx, x, y, f, 27 + X, -30 + hy, 5, 1, c('#1a2a24'), 0);
  else {
    boxF(ctx, x, y, f, 27 + X, -32 + hy, 5, 4, c(o.rage ? '#fff27a' : '#ffd36b'), 0);
    boxF(ctx, x, y, f, 29 + X, -31 + hy, 2, 2, c('#1a1408'), 0);
    if (o.rage && !W && (t >> 2) % 2) boxF(ctx, x, y, f, 31 + X, -33 + hy, 3, 1, '#ff3b3b', 0);   // glühender Blick
  }
  // Rüssel (schnaubt)
  const snort = p.move || o.rage ? ((t >> 3) % 2) : 0;
  boxF(ctx, x, y, f, 35 + X + snort, -27 + hy, 8, 10, c('#3a5a50'), 2);
  boxF(ctx, x, y, f, 40 + X + snort, -23 + hy, 2, 2, c('#1a2a24'), 0); boxF(ctx, x, y, f, 40 + X + snort, -19 + hy, 2, 2, c('#1a2a24'), 0);
  // Maul: öffnet sich stufenlos (Schlund mit Zähnen); der Unterkiefer klappt nach unten
  const jaw = Math.round((p.jaw || 0) * 9);
  if (jaw > 1) {
    boxF(ctx, x, y, f, 24 + X, -17 + hy, 16, jaw, c('#5a0e1c'), 0);
    if (jaw > 3) boxF(ctx, x, y, f, 27 + X, -15 + hy + Math.round(jaw / 2), 8, 2, c('#a8304a'), 0);   // Zunge
    for (let i = 0; i < 4; i++) { boxF(ctx, x, y, f, 25 + X + i * 4, -17 + hy, 2, 3, c('#ffffff'), 0); boxF(ctx, x, y, f, 26 + X + i * 4, -20 + hy + jaw, 2, 3, c('#ffffff'), 0); }
  } else boxF(ctx, x, y, f, 24 + X, -16 + hy, 14, 2, c('#1a2a24'), 0);
  // Hauer: gebogen nach vorn und oben, Spitzen rötlich (der untere Kiefer nimmt sie mit)
  const T1 = c('#f0e4d0'), T2 = c('#e8d8c0'), T3 = c('#d88a7a'), jy = hy + Math.max(0, jaw - 3);
  boxF(ctx, x, y, f, 34 + X, -14 + jy, 5, 4, T1, 1); boxF(ctx, x, y, f, 38 + X, -18 + jy, 5, 5, T2, 1);
  boxF(ctx, x, y, f, 42 + X, -25 + jy, 4, 7, T2, 1); boxF(ctx, x, y, f, 43 + X, -30 + jy, 3, 5, T3, 0);
  boxF(ctx, x, y, f, 22 + X, -13 + jy, 4, 3, T1, 0); boxF(ctx, x, y, f, 19 + X, -17 + jy, 4, 4, T2, 0); boxF(ctx, x, y, f, 18 + X, -22 + jy, 3, 5, T3, 0);
  // Atemwolken beim Schnauben
  if (!W && p.snort && t % 18 === 0) FX.burst(x + f * (44 + X), y - 22 + hy, ['#e8f4ee', '#c8d8d0'], 2, 0.8, 1, 16, -0.02);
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

// ---------- Zusammenbruch nach dem Sieg: taumelt, knickt ein, löst sich in Rauch und Blüten auf ----------
class FengFall {
  constructor(b) { Object.assign(this, { x: b.x, y: b.y, f: b.facing, t: 0, done: false, rage: b.phase === 2,
    p: Object.assign({}, b.pose || {}, { move: 0, air: 0, paw: 0, snort: 0 }) }); }
  update() {
    this.t++;
    const p = this.p, t = this.t;
    if (t < 40) { p.lift = -6 + Math.sin(t * 0.5) * 3; p.jaw = 1; p.mane = 1.6 - t / 40; }      // letztes Brüllen, taumelt
    else if (t < 70) { p.kneel = 1; p.lift += (10 - p.lift) * 0.2; p.jaw = 0.4; p.mane = 0.4; }
    else { p.crouch += (8 - p.crouch) * 0.1; p.headY = (p.headY || 0) + (5 - (p.headY || 0)) * 0.1; p.jaw = 0.1; p.mane = 0.2; }
    if (t === 40 || t === 72) { G.shake = Math.max(G.shake, 6); FX.dust(this.x, this.y, 8); }
    if (t > 80 && t % 3 === 0) FX.burst(this.x + (Math.random() - 0.5) * 60, this.y - Math.random() * 44, ['#8fd0b0', '#ff9ac0', '#ffffff'], 1, 0.6, 1, 40, -0.04);
    if (t > 150) this.done = true;
  }
  draw(ctx) {
    ctx.globalAlpha = this.t > 90 ? Math.max(0, 1 - (this.t - 90) / 60) : 1;
    drawFengxi(ctx, this.x + (this.t < 40 && (this.t >> 1) % 2 ? 1 : 0), this.y, this.f, { t: this.t < 70 ? this.t : 0, rage: this.rage && this.t < 40, p: this.p });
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
  update() { if (this.stagger > 0 && --this.stagger === 0) { this.mode = 'walk'; this.cd = 30; } super.update(); this.animate(); }
  // Haltung je nach Angriff; weich überblenden, Angriffe schnappen schneller um
  animate() {
    const m = this.mode, mt = this.mt || 0, p = this.pose || (this.pose = { lift: 0, crouch: 0, head: 0, headY: 0, jaw: 0, gait: 0, move: 0, air: 0, mane: 1, puff: 0, kneel: 0, bob: 0, paw: 0, snort: 0 });
    const T = { lift: 0, crouch: 0, head: 0, headY: 0, jaw: 0, mane: 1, puff: 0 };
    let k = 0.18, tremble = 0;
    p.kneel = this.stagger > 0 ? 1 : 0; p.paw = 0; p.snort = 0;
    switch (m) {
      case 'walk': T.lift = Math.sin(this.t * 0.05) * 0.8; p.snort = Math.abs(this.vx) < 0.3 ? 1 : 0; break;
      case 'roar':
        if (mt > 60) { T.lift = 3; T.crouch = 3; T.head = -3; T.jaw = 0.2; tremble = 1; }      // holt Luft
        else { T.lift = -11; T.jaw = 1; T.mane = 1.7; T.headY = -2; tremble = 1; k = 0.35; }
        break;
      case 'tuskWind': T.lift = 5; T.crouch = 3; T.head = -5; T.headY = 3; tremble = mt < 10 ? 1 : 0; break;
      case 'tusk': T.lift = mt > 6 ? 2 : -8; T.head = 8; T.headY = mt > 6 ? 2 : -6; T.jaw = 0.3; k = 0.55; break;
      case 'stompWind': T.lift = -13; T.head = -2; T.jaw = 0.5; tremble = mt < 10 ? 1 : 0; k = 0.25; break;
      case 'stomp': T.lift = 6; T.crouch = 4; T.head = 3; k = 0.6; break;
      case 'chargeWind': T.lift = 5; T.crouch = 3; T.head = 2; T.headY = 2; p.paw = 1; p.snort = 1; tremble = 1; break;
      case 'charge': T.lift = 4; T.crouch = 1; T.head = 4; T.headY = 2; T.jaw = 0.2; T.mane = 1.3; k = 0.4; break;
      case 'leapWind': T.lift = 2; T.crouch = 7; T.head = -2; tremble = 1; k = 0.3; break;
      case 'leap': T.lift = this.vy < 0 ? -5 : 5; T.head = 3; T.jaw = 0.4; T.mane = 1.4; k = 0.3; break;
      case 'maneWind': T.lift = -4; T.crouch = 2; T.mane = 1.4 + (1 - mt / 30) * 0.6; T.jaw = 0.3; tremble = 1; break;
      case 'mane': T.lift = -7; T.mane = 2.1; T.jaw = 0.6; T.headY = -2; break;
      case 'inhaleWind': T.lift = -2; T.jaw = 0.6; T.puff = 0.4; T.head = -2; break;
      case 'inhale': T.lift = 2; T.jaw = 1; T.puff = 1; T.head = 3; T.headY = 2; break;
      case 'bite': T.lift = 3; T.jaw = mt > 8 ? 1 : 0; T.head = 9; T.headY = 3; T.puff = 0.2; k = 0.6; break;
      case 'smokeWind': T.lift = -6; T.crouch = 2; T.jaw = 0.8; T.mane = 0.6; tremble = 1; break;
      case 'rec': T.lift = 2; T.crouch = 1; T.jaw = 0.35; T.headY = 1; p.snort = 1; break;
      case 'kneel': break;
    }
    if (p.kneel) { T.lift = 9; T.crouch = 3; T.head = 2; T.headY = 3; T.jaw = 0.25; T.mane = 0.5; k = 0.3; }
    if (!this.active) { T.lift = Math.sin(this.t * 0.04) * 1; T.headY = 3; T.head = 2; p.snort = 1; }   // grast, bis man kommt
    for (const key in T) p[key] += (T[key] - p[key]) * k;
    const spd = Math.abs(this.vx);
    p.move = spd > 0.25 && this.onGround ? 1 : 0;
    p.gait += spd * 0.16;
    p.air = this.onGround ? 0 : clamp(this.vy / 6, -1, 1);
    p.bob = p.move ? Math.round(Math.abs(Math.sin(p.gait)) * -1.5) : Math.sin(this.t * 0.06) * (m === 'rec' ? 1.4 : 0.7);
    this.tremble = tremble;
  }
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
    G.effects.push(new FengFall(this));
    if (!Skills.unlocked('fengxi')) Skills.discover('fengxi');
    if (Explore.active) Items.fengxiLoot(this);
    Quests.on('boss', { id: 'fengxi' });
  }
  drawBody(ctx, x, white) {
    const m = this.mode;
    if (!this.pose) this.animate();
    const jx = this.tremble && (this.t >> 1) % 2 ? 1 : 0;
    drawFengxi(ctx, x + jx, this.y, this.facing, { white, t: this.t, rage: this.phase === 2, p: this.pose });
    // Saugwirbel vor dem Schlund
    if (!white && m === 'inhale') for (let i = 0; i < 3; i++) {
      const d = 70 - ((this.t * 3 + i * 24) % 70), a = (1 - d / 70) * 0.7;
      ctx.globalAlpha = a; ctx.fillStyle = '#e8f8f0';
      const cx = x + this.facing * (44 + d), cy = this.y - 22 + this.pose.lift;
      ctx.fillRect(Math.round(cx) - 1, Math.round(cy - d * 0.25), 2, Math.round(d * 0.5) + 2);
      ctx.globalAlpha = 1;
    }
    // Ansturm: Geschwindigkeitslinien
    if (!white && m === 'charge') { ctx.fillStyle = 'rgba(232,248,240,0.5)'; for (let i = 0; i < 4; i++) ctx.fillRect(Math.round(x - this.facing * (40 + ((this.t * 7 + i * 13) % 40))), this.y - 40 + i * 9, 14, 1); }
    const warn = ['tuskWind', 'stompWind', 'chargeWind', 'leapWind', 'maneWind', 'inhaleWind', 'smokeWind'].includes(m);
    if (!white && warn && (this.t >> 2) % 2) pixelText(ctx, '!', x, this.y - this.h - 22, '#ff3b3b', 'center', 16);
    if (!white && this.stagger > 0) for (let i = 0; i < 3; i++) {     // Sterne kreisen um den Kopf
      const a = this.t * 0.12 + i * 2.1, sx = x + this.facing * 30 + Math.cos(a) * 12, sy = this.y - 40 + this.pose.lift + Math.sin(a) * 4;
      ctx.fillStyle = '#ffd36b'; ctx.fillRect(Math.round(sx) - 1, Math.round(sy), 3, 1); ctx.fillRect(Math.round(sx), Math.round(sy) - 1, 1, 3);
    }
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
