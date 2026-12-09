'use strict';
// ============================================================
//  Questline "Der Stein vom Blumenfruchtberg", Teil 5: Sun Wukong
//    wk21  Der Stein erwacht: Zwischensequenz auf der Affenspitze, erster Kampf.
//          Bei halbem Leben flieht er auf seiner Wolke: ohne Stab kämpft er nicht weiter.
//    wk22  Der Große Weise: die Säule ist leer, er wartet auf dem Gipfel.
//          Kampf in drei Phasen (Stab · Hundert Haare · Himmelsgleich).
//  Belohnung: Ruyi Jingu Bang (erwacht), Rüstung des Großen Weisen, Skill-Tree "Großer Weiser".
// ============================================================

const SUN = 'Sun Wukong';
const WK_LOOK1 = { name: '', race: 'affe', skin: '#c8922e', hair: '#3a2a1a', outfit: '#7a4a24', accent: '#c8202a', weapon: 'faust', armor: 'tigerfell' };
const WK_LOOK2 = Object.assign({}, WK_LOOK1, { weapon: 'jingubang', armor: 'grosserweiser' });

// ---------- Gebiet: Gipfel über der Affenspitze ----------
Object.assign(ROOMS, {
  blumengipfel: { name: 'Blumenfruchtgipfel', realm: 'mensch', theme: 'heaven', cols: 80, rows: 14, map: [26, -9, 3, 1],
    solid: [[0, 12, 2, 2], [6, 12, 74, 2]],
    plat: [[1, 8, 7], [22, 8, 6], [37, 6, 7], [54, 8, 6]],
    exits: [{ s: 'D', a: 2, b: 5, to: 'affenspitze', bossLock: true }],
    deco: [['peach', 14, 12], ['peach', 70, 12]] },
});
ROOMS.affenspitze.plat.push([39, 4, 6]);
ROOMS.affenspitze.exits.push({ s: 'U', a: 40, b: 43, to: 'blumengipfel', need: 'gipfel' });
for (const ex of ROOMS.affenspitze.exits) ex.bossLock = true;           // während eines Kampfes bleibt die Spitze zu
Object.assign(KEYS, { gipfel: { name: 'Ruf vom Gipfel', sub: 'DER GROSSE WEISE WARTET AUF DEM GIPFEL', col: '#ffd36b' } });

// ---------- Ausrüstung ----------
const W5_SRC = { src: 'quest', quest: 'wk22', text: 'Questline: Der Stein vom Blumenfruchtberg' };
WEAPONS.push({ id: 'jingubang', name: 'Ruyi Jingu Bang · Erwacht', base: 'bo', w: 1, dmg: 1.42, speed: 1, reach: 20, tempo: 'mittel',
  pal: { s: 'jingubang', len: 1.3 }, src: W5_SRC, m: { crit: 8, boss: 10 },
  desc: 'Schwarzes Eisen, goldene Ringe, dreizehntausendfünfhundert Pfund. In deinen Händen wiegt er nichts. Die Inschrift glüht.' });
ARMORS.push({ id: 'grosserweiser', name: 'Rüstung des Großen Weisen', base: 'panzer', w: 1, def: 0.48,
  pal: { s: 'grosserweiser', iron: '#3a2a30', gold: '#ffd36b' }, src: W5_SRC, m: { hp: 30, dmg: 10, jump: 10 },
  desc: 'Schwarzer Lack und Gold, ein Umhang wie Glut, zwei Fasanenfedern bis in den Himmel. Sun Wukong hat sie dir geschenkt.' });
ARMORS.push({ id: 'tigerfell', name: 'Tigerfellschurz', base: 'gewand', w: 0, def: 0.14,
  pal: { s: 'tigerfell', cloth: '#a8702a' }, src: { src: 'craft', mats: { affenhaar: 12, fell: 4 }, mon: 260 }, m: { run: 6, jump: 6 },
  desc: 'Ein Tigerfell um die Hüfte, eine rote Schärpe, ein goldener Stirnreif. So sah er aus, bevor er König wurde.' });
Object.assign(ENEMY_XP, { wukong: 1200, wukong2: 3000, haarklon: 0 });

// ---------- Effekte ----------
// Boden unter einem Punkt finden (Raster-Räume)
function groundBelow(x, y) {
  for (let yy = Math.max(0, y - 6); yy < LEVEL.h; yy += 4) if (solidAt(x, yy)) return Math.floor(yy / TILE) * TILE;
  return y;
}
// Der Stab wächst waagerecht: erst ein goldener Strich als Warnung, dann schießt er heraus
class StaffLine {
  constructor(x, y, dir, len, delay, thick = 6, ally = null) {
    Object.assign(this, { x, y, dir, len, delay, thick, ally, t: 0, cur: 0, done: false, hit: false, hitSet: new Set() });
  }
  onParry() { this.hit = true; }
  update() {
    this.t++;
    const a = this.t - this.delay;
    if (a < 0) return;
    this.cur = a < 8 ? this.len * a / 8 : a < 24 ? this.len : a < 32 ? this.len * (32 - a) / 8 : 0;
    if (a === 1) G.shake = Math.max(G.shake, this.thick > 8 ? 8 : 3);
    if (a >= 1 && a < 24) {
      const x0 = this.dir > 0 ? this.x : this.x - this.cur, y0 = this.y - this.thick / 2 - 2;
      if (this.ally) {
        for (const e of enemiesIn(x0, y0 - 6, this.cur, this.thick + 12)) if (!this.hitSet.has(e)) {
          this.hitSet.add(e); techHit(this.ally, e, { dmg: this.ally.dmg(this.dmg || 8), kx: this.dir * 4, ky: -2.6, stun: 36, stop: 4, name: 'Ruyi wächst' });
        }
      } else if (!this.hit) {
        const P = G.player;
        if (overlap(x0, y0, this.cur, this.thick + 4, P.x - P.w / 2, P.y - P.h, P.w, P.h) && P.hurt(this.thick > 8 ? 16 : 12, this.dir * 4, -3, this)) this.hit = true;
      }
    }
    if (a >= 32) this.done = true;
  }
  draw(ctx) {
    const a = this.t - this.delay, th = this.thick;
    if (a < 0) {                                                       // Warnung: flackernde Goldlinie
      if ((this.t >> 2) % 2) { ctx.fillStyle = 'rgba(255,214,110,0.55)'; ctx.fillRect(Math.round(this.dir > 0 ? this.x : this.x - this.len), Math.round(this.y), this.len, 1); }
      return;
    }
    if (this.cur <= 1) return;
    const x0 = Math.round(this.dir > 0 ? this.x : this.x - this.cur), y0 = Math.round(this.y - th / 2), w = Math.round(this.cur);
    softGlow(ctx, this.x + this.dir * this.cur, this.y, th * 3, '255,210,100', 0.35);
    ctx.fillStyle = '#241a1a'; ctx.fillRect(x0, y0, w, th);
    ctx.fillStyle = '#4a3a34'; ctx.fillRect(x0, y0, w, 1);
    const capW = Math.min(w, th * 3), tipX = this.dir > 0 ? x0 + w - capW : x0;
    vbox(ctx, tipX, y0 - 1, capW, th + 2, '#d8a040', 1);
    ctx.fillStyle = '#ffe9a0'; ctx.fillRect(this.dir > 0 ? tipX + 2 : tipX + capW - 4, y0 - 1, 2, th + 2);
    for (let i = 12; i < w - capW; i += 14) { ctx.fillStyle = (i / 14 + (this.t >> 3)) % 3 < 1 ? '#fff2c0' : '#c8762a'; ctx.fillRect(this.dir > 0 ? x0 + i : x0 + w - i, y0 + th / 2 - 1, 3, 2); }
  }
}
// Riesenstab fällt vom Himmel: Schatten, Goldsäule, Einschlag mit Bodenwellen
class GiantPillar {
  constructor(x, gy, delay, ally = null, dmg = 14) {
    Object.assign(this, { x, gy, t: -(delay || 0), ally, dmg, done: false, hit: false, hitSet: new Set(), W: ally ? 18 : 22 });
  }
  onParry() { this.hit = true; }
  update() {
    this.t++;
    if (this.t === 46) {
      G.shake = Math.max(G.shake, 12); G.hitstop = Math.max(G.hitstop, 4);
      FX.burst(this.x, this.gy - 6, ['#ffd36b', '#ffffff', '#c9b9a6', '#c8762a'], 30, 3.6, 2, 30);
      const cols = ['#d8a040', '#ffe9a0', '#ffffff'];
      if (!this.ally) G.effects.push(new BeastWave(this.x, this.gy, 1, 3.2, cols), new BeastWave(this.x, this.gy, -1, 3.2, cols));
    }
    if (this.t >= 44 && this.t < 52) {
      const x0 = this.x - this.W / 2 - 4;
      if (this.ally) {
        for (const e of enemiesIn(x0 - 16, this.gy - 60, this.W + 40, 60)) if (!this.hitSet.has(e)) {
          this.hitSet.add(e); techHit(this.ally, e, { dmg: this.ally.dmg(this.dmg), kx: (Math.sign(e.x - this.x) || 1) * 2.4, ky: -4.6, stun: 46, stop: 6, name: 'Himmelsstab', launch: true });
        }
      } else if (!this.hit) {
        const P = G.player;
        if (overlap(x0, 0, this.W + 8, this.gy, P.x - P.w / 2, P.y - P.h, P.w, P.h) && P.hurt(18, Math.sign(P.x - this.x) || 1, -4, this)) this.hit = true;
      }
    }
    if (this.t > 80) this.done = true;
  }
  draw(ctx) {
    if (this.t < 0) return;
    const W = this.W, k = Math.min(1, this.t / 44);
    if (this.t < 46) {                                                // Schatten + Goldsäule als Warnung
      ctx.fillStyle = `rgba(20,14,10,${0.2 + k * 0.4})`; ctx.fillRect(Math.round(this.x - W / 2 - 6 * k), this.gy - 2, Math.round(W + 12 * k), 2);
      ctx.fillStyle = `rgba(255,214,110,${0.06 + k * 0.12 + ((this.t >> 2) % 2) * 0.05})`; ctx.fillRect(Math.round(this.x - W / 2), 0, W, this.gy);
    }
    const top = this.t < 44 ? -400 + (this.t / 44) * (this.t / 44) * 400 : 0, a = this.t > 66 ? (80 - this.t) / 14 : 1;
    if (this.t < 30) return;
    ctx.globalAlpha = Math.max(0, a);
    const y0 = Math.round(top + (this.gy - 360)), h = 360;
    softGlow(ctx, this.x, this.gy - 40, 50, '255,210,100', 0.3);
    ctx.fillStyle = '#241a1a'; ctx.fillRect(Math.round(this.x - W / 2), y0, W, h);
    ctx.fillStyle = '#4a3a34'; ctx.fillRect(Math.round(this.x - W / 2), y0, 3, h);
    vbox(ctx, this.x - W / 2 - 3, y0 + h - 40, W + 6, 40, '#d8a040', 1);
    for (const dy of [h - 36, h - 8]) { ctx.fillStyle = '#ffe9a0'; ctx.fillRect(Math.round(this.x - W / 2 - 3), y0 + dy, W + 6, 3); }
    for (let i = 0; i < 6; i++) { ctx.fillStyle = (i + (this.t >> 3)) % 4 ? '#c8762a' : '#fff2c0'; ctx.fillRect(Math.round(this.x - 2), y0 + h - 70 - i * 24, 4, 8); }
    ctx.globalAlpha = 1;
  }
}

// ---------- Haar-Klone des Großen Weisen (Gegner) ----------
class WukongClone extends Enemy {
  constructor(x, y, look) {
    super(x, y);
    Object.assign(this, { kind: 'haarklon', w: 14, h: 36, hp: 45, maxHp: 45, kbMul: 1.3, life: 480, awake: true, grabbable: true,
      colors: ['#ffd36b', '#c8922e', '#ffffff'], rig: clonePose(HERO_POSES.idle), look, cd: 30 + Math.random() * 40 | 0 });
  }
  ai() {
    if (--this.life <= 0) { this.poof(); return; }
    const P = this.player, d = this.facePlayer();
    if (this.mode === 'swingWind') { this.vx *= 0.7; if (--this.mt <= 0) { this.mode = 'swing'; this.mt = 10; this.hitDone = false; this.vx = this.facing * 2.4; } return; }
    if (this.mode === 'swing') { this.attackBox(0, -32, 28, 32, 8, 2.4, -2); this.vx *= 0.85; if (--this.mt <= 0) { this.mode = 'walk'; this.cd = 60; } return; }
    if (this.cd > 0) this.cd--;
    if (d > 24) this.vx += (this.facing * 1.9 - this.vx) * 0.12; else this.vx *= 0.7;
    if (this.onGround && P.y < this.y - 30 && Math.random() < 0.02) { this.vy = -6; this.onGround = false; }
    if (d < 34 && this.cd <= 0 && Math.abs(P.y - this.y) < 30) { this.mode = 'swingWind'; this.mt = 16; }
  }
  poof() { this.dead = true; FX.burst(this.x, this.y - 18, ['#ffd36b', '#fff2c0', '#ffffff'], 16, 2, 2, 22, -0.02); }
  die() { this.poof(); G.shake = Math.max(G.shake, 2); }
  targetPose() {
    if (this.mode === 'swingWind') return HERO_POSES.wpBack;
    if (this.mode === 'swing') return HERO_POSES.wpDownFwd;
    return heroPose(!this.onGround ? 'jump' : Math.abs(this.vx) > 0.3 ? 'run' : 'idle', this.t);
  }
  drawBody(ctx, x, white) {
    if (!white) softGlow(ctx, x, this.y - 18, 18, '255,210,100', 0.12);
    ctx.globalAlpha = this.life < 40 && (this.life >> 2) % 2 ? 0.4 : 0.82;
    drawHero(ctx, x, this.y, this.facing, this.rig, this.look, { tint: white, grounded: this.onGround, vx: this.vx, vy: this.vy, t: this.t });
    ctx.globalAlpha = 1;
  }
}

// ============================================================
//  SUN WUKONG
//   Stufe 1 (Tigerfell, Fäuste): Schlagserie, Salto mit Tritt, Wolkensturz, ab 75 % Haar-Klone. Flieht bei 50 %.
//   Stufe 2 (Großer Weiser, Ruyi Jingu Bang), drei Phasen:
//     1  Stabkombo, Stab schießt waagerecht heraus, Stabhochsprung mit Einschlag
//     2  (66 %) Hundert Haare: drei Klone, Wolkensturz in Serie
//     3  (33 %) Himmelsgleich: Riesenstäbe fallen vom Himmel, der Stab fegt über den ganzen Boden
// ============================================================
class SunWukong extends BeastBoss {
  constructor(x, y, stage) {
    const s2 = stage === 2, hp = s2 ? 2600 : 1200;
    super(x, y, { kind: s2 ? 'wukong2' : 'wukong', name: SUN, stage,
      title: s2 ? 'DER GROSSE WEISE' : 'SUN WUKONG', sub: s2 ? 'DEM HIMMEL GLEICH' : 'DER AFFE AUS DEM STEIN',
      rage: ['HUNDERT HAARE', 'EIN AFFE WIRD ZUR ARMEE'], w: 16, h: 38, hp, maxHp: hp, poiseMax: s2 ? 120 : 80,
      colors: ['#ffd36b', '#c8922e', '#c8202a', '#ffffff'], rig: clonePose(HERO_POSES.idle), look: s2 ? WK_LOOK2 : WK_LOOK1, combo: 0 });
  }
  sp(n) { return Math.round(n * (this.phase >= 3 ? 0.68 : this.phase === 2 ? 0.82 : 1)); }
  update() {
    if (this.fleeing) { this.hp = Math.max(this.hp, 1); this.dying = false; }
    super.update();
  }
  ai() {
    if (this.intro) { this.vx *= 0.8; this.facePlayer(); return; }
    if (this.fleeing) return this.fleeTick();
    if (this.stage === 1 && this.hp <= this.maxHp * 0.5 && this.stagger <= 0) return this.startFlee();
    if (this.stage === 2 && this.active && this.stagger <= 0 && this.mode === 'walk') {
      if (this.phase === 1 && this.hp < this.maxHp * 0.66) { this.phase = 2; this.fly = false; this.vx = 0; this.go('roar', 80); return; }
      if (this.phase === 2 && this.hp < this.maxHp * 0.33) {
        this.rage = ['HIMMELSGLEICH', 'DER STAB WÄCHST BIS ZUM HIMMEL']; this.phase = 3; this.fly = false; this.vx = 0; this.go('roar', 90); return;
      }
    }
    super.ai();
  }
  // ----- Flucht nach Stufe 1 -----
  startFlee() {
    this.fleeing = true; this.mode = 'flee'; this.mt = 0; this.vx = 0; this.fly = false;
    G.effects = G.effects.filter(e => !(e instanceof BeastWave || e instanceof StaffLine || e instanceof GiantPillar));
    for (const e of G.enemies) if (e instanceof WukongClone) e.poof();
    Story.talk([SUN, 'Hah! Nicht schlecht, gar nicht schlecht!'],
      [SUN, 'Aber mit leeren Händen gegen jemanden in MEINER Rüstung? Nein, nein. Ich hol mir erst mal, was mir gehört.'],
      [SUN, 'Fang mich, wenn du kannst!']);
  }
  fleeTick() {
    if (Story.talking) { this.vx *= 0.8; this.facePlayer(); return; }
    this.mt++;
    if (this.mt === 1) { this.fly = true; this.vy = -3; G.msg = { text: 'ER FLIEHT', sub: 'AUF SEINER WOLKE IN RICHTUNG DSCHUNGEL', t: 180 }; }
    this.vy = Math.max(this.vy - 0.15, -5); this.vx += (this.facing * -1 * 4 - this.vx) * 0.05;
    if (this.t % 2 === 0) cloudPuff(this.x, this.y + 4, 1);
    if (this.mt > 70) { this.dead = true; Explore.boss = null; Weiser.fled(); }
  }
  // ----- Kampf -----
  think(P) {
    const d = Math.abs(P.x - this.x), gy = this.y;
    if (this.mode === 'walk') this.fly = false;
    switch (this.mode) {
      case 'walk': {
        this.facePlayer();
        const want = this.stage === 1 ? 46 : 64, dir = d > want + 10 ? 1 : d < want - 14 ? -1 : 0;
        this.vx += (this.facing * dir * (this.phase >= 3 ? 2.4 : 1.9) - this.vx) * 0.1;
        if (this.onGround && this.t % 55 === 0 && Math.random() < 0.6) { this.vy = -4.6; this.onGround = false; }   // Affe: hüpft herum
        if (this.cd <= 0) this.pick(d);
        break;
      }
      // Stufe 1: Fäuste
      case 'flurryWind': this.vx *= 0.7; if (--this.mt <= 0) { this.facePlayer(); this.combo = 0; this.go('flurry', 10); this.vx = this.facing * 4.4; } break;
      case 'flurry':
        this.attackBox(0, -32, 24, 30, 9, 2, -1.5); this.vx *= 0.82;
        if (--this.mt <= 0) { if (++this.combo < 3) { this.facePlayer(); this.go('flurry', 10); this.vx = this.facing * 3.6; } else { this.vx = this.facing * 2; this.go('rec', this.sp(30)); } }
        break;
      case 'flipWind':
        if (this.mt === 22) { this.vy = -6.2; this.vx = -this.facing * 2.6; this.onGround = false; }
        if (--this.mt <= 0) { this.facePlayer(); this.go('diveKick', 40); this.vx = this.facing * 5.2; this.vy = 4.6; }
        break;
      case 'diveKick':
        this.attackBox(-4, -26, 26, 26, 12, 3, -3);
        if (this.onGround || --this.mt <= 0) { G.shake = Math.max(G.shake, 4); FX.dust(this.x, this.y, 8); this.go('rec', this.sp(28)); }
        break;
      // beide: Wolkensturz
      case 'cloudUp':
        this.fly = true;
        this.vy += ((70 - this.y) * 0.06 - this.vy) * 0.12;
        this.vx += (clamp((P.x - this.x) * 0.04, -3.6, 3.6) - this.vx) * 0.1;
        if (this.t % 3 === 0) cloudPuff(this.x, this.y + 4, 1);
        if (--this.mt <= 0) { this.facePlayer(); this.go('cloudDive', 60); this.vx = clamp((P.x - this.x) / 18, -5, 5); this.vy = 7; }
        break;
      case 'cloudDive':
        this.fly = true; this.vy = 7.5;
        this.attackBox(-8, -36, 26, 36, 13, 3, -4);
        if (this.onGround || this.y >= groundBelow(this.x, this.y - 30) - 1 || --this.mt <= 0) {
          this.fly = false; G.shake = Math.max(G.shake, 7); FX.dust(this.x, this.y, 12);
          const cols = ['#ffd36b', '#fff2c0', '#ffffff'];
          G.effects.push(new BeastWave(this.x, this.y, 1, 3, cols), new BeastWave(this.x, this.y, -1, 3, cols));
          if (this.dives > 1) { this.dives--; this.go('cloudUp', this.sp(34)); }
          else this.go('rec', this.sp(36));
        }
        break;
      case 'hairWind':
        this.vx *= 0.7;
        if (this.mt % 8 === 0) FX.burst(this.x + this.facing * 8, this.y - 30, ['#ffd36b', '#fff2c0'], 3, 1.2, 1, 22, -0.02);
        if (--this.mt <= 0) {
          const n = this.stage === 1 ? 2 : 3;
          for (let i = 0; i < n; i++) {
            const cx = clamp(this.x + (i - (n - 1) / 2) * 46 + this.facing * 20, 24, LEVEL.w - 24);
            const c = new WukongClone(cx, groundBelow(cx, this.y - 40), this.look); c.facing = this.facing;
            FX.burst(cx, c.y - 18, ['#ffd36b', '#fff2c0', '#ffffff'], 14, 2, 2, 24, -0.02);
            G.enemies.push(c);
          }
          G.msg = { text: 'HUNDERT HAARE', sub: 'ER PUSTET SEINE HAARE IN DEN WIND', t: 100 };
          this.go('rec', this.sp(40));
        }
        break;
      // Stufe 2: Stab
      case 'comboWind': this.vx *= 0.7; if (--this.mt <= 0) { this.facePlayer(); this.combo = 0; this.go('combo', 12); this.vx = this.facing * 4; } break;
      case 'combo':
        this.attackBox(-6, -40, 46, 40, 11, 2.6, -2); this.vx *= 0.85;
        if (this.mt === 10) FX.burst(this.x + this.facing * 24, this.y - 22, ['#ffd36b', '#ffffff'], 4, 1.6, 1, 10, 0);
        if (--this.mt <= 0) {
          if (++this.combo < (this.phase >= 2 ? 4 : 3)) { this.facePlayer(); this.go('combo', 12); this.vx = this.facing * 3.4; }
          else this.go('rec', this.sp(32));
        }
        break;
      case 'thrustWind':
        this.vx *= 0.7;
        if (this.mt === this.sp(34)) {
          const n = this.phase >= 2 ? 2 : 1;
          for (let i = 0; i < n; i++) G.effects.push(new StaffLine(this.x + this.facing * 10, this.y - (i ? 8 : 22), this.facing, 300, 30 + i * 22, 6));
        }
        if (--this.mt <= 0) this.go('rec', this.sp(52));
        break;
      case 'vaultWind':
        this.vx *= 0.6;
        if (--this.mt <= 0) { this.facePlayer(); this.vy = -8.2; this.onGround = false; this.vx = clamp((P.x - this.x) / 34, -5, 5); this.go('vault', 80); }
        break;
      case 'vault':
        if (this.vy > 0) this.attackBox(-10, -40, 36, 40, 14, 3, -4);
        if (this.onGround || --this.mt <= 0) {
          G.shake = Math.max(G.shake, 8); FX.dust(this.x, this.y, 12);
          const cols = ['#d8a040', '#ffe9a0', '#ffffff'];
          G.effects.push(new BeastWave(this.x, this.y, 1, 3.4, cols), new BeastWave(this.x, this.y, -1, 3.4, cols));
          this.go('rec', this.sp(40));
        }
        break;
      case 'giantWind':
        this.vx *= 0.7; this.fly = true; this.vy += ((gy - 30 > 60 ? -1.2 : 0) - this.vy) * 0.1;
        if (this.mt === 50) {
          const n = 3;
          for (let i = 0; i < n; i++) {
            const x = clamp(P.x + (i - 1) * 74 + (Math.random() * 16 - 8), 30, LEVEL.w - 30);
            G.effects.push(new GiantPillar(x, groundBelow(x, 60), i * 24));
          }
        }
        if (--this.mt <= 0) { this.fly = false; this.go('rec', this.sp(70)); }
        break;
      case 'sweepWind':
        this.vx *= 0.6;
        if (this.mt === 60) G.effects.push(new StaffLine(this.x - this.facing * 12, this.y - 8, this.facing, LEVEL.w, 56, 14));
        if (--this.mt <= 0) this.go('rec', this.sp(60));
        break;
      default: this.mode = 'walk';
    }
  }
  pick(d) {
    const r = Math.random(), P = this.player, clones = G.enemies.filter(e => e instanceof WukongClone && !e.dead).length;
    if (this.stage === 1) {
      if (this.hp < this.maxHp * 0.75 && !clones && r < 0.3) return this.go('hairWind', 46);
      if (d < 70 && r < 0.55) return this.go('flurryWind', this.sp(18));
      if (r < 0.75) return this.go('flipWind', 22);
      this.dives = 1; return this.go('cloudUp', 50);
    }
    if (this.phase >= 3) { const q = Math.random(); if (q < 0.26) return this.go('giantWind', 90); if (q < 0.44) return this.go('sweepWind', 66); }
    if (this.phase >= 2 && !clones && r < 0.22) return this.go('hairWind', 40);
    if (d < 80 && r < 0.6) return this.go('comboWind', this.sp(20));
    if (r < 0.75) return this.go('thrustWind', this.sp(34));
    if (r < 0.88 || this.phase === 1) return this.go('vaultWind', this.sp(20));
    this.dives = 3; return this.go('cloudUp', 44);
  }
  die() {
    Enemy.prototype.die.call(this);
    FX.burst(this.x, this.y - 20, ['#ffd36b', '#fff2c0', '#c8202a', '#ffffff'], 80, 4, 2, 60);
    G.shake = 14; G.hitstop = 20;
    G.effects = G.effects.filter(e => !(e instanceof BeastWave || e instanceof StaffLine || e instanceof GiantPillar));
    for (const e of G.enemies) if (e instanceof WukongClone) e.poof();
    Weiser.won(this);
  }
  targetPose() {
    const m = this.mode, s1 = this.stage === 1;
    if (this.intro) return heroPose(this.introPose || 'idle', this.t);
    if (m === 'roar') return HERO_POSES.cheer;
    if (m === 'flee') return HERO_POSES.wave;
    if (m === 'kneel' || this.stagger > 0) return HERO_POSES.land;
    if (m === 'flurryWind') return HERO_POSES.windup;
    if (m === 'flurry') return this.combo % 2 ? HERO_POSES.cross : HERO_POSES.jab;
    if (m === 'flipWind') return this.mt < 22 ? HERO_POSES.dive : HERO_POSES.land;
    if (m === 'diveKick') return HERO_POSES.airkick2;
    if (m === 'cloudUp') return HERO_POSES.jump;
    if (m === 'cloudDive') return s1 ? HERO_POSES.dive : HERO_POSES.wpAirDown;
    if (m === 'hairWind') return HERO_POSES.palm;
    if (m === 'comboWind' || m === 'thrustWind' && this.mt > this.sp(34) - 4) return HERO_POSES.wpBack;
    if (m === 'combo') return this.combo % 2 ? HERO_POSES.wpCrossBack : HERO_POSES.wpDownFwd;
    if (m === 'thrustWind') return HERO_POSES.wpThrust;
    if (m === 'vaultWind') return HERO_POSES.wpLow;
    if (m === 'vault') return this.vy < 0 ? HERO_POSES.wpAirUp : HERO_POSES.wpAirDown;
    if (m === 'giantWind') return HERO_POSES.wpUp;
    if (m === 'sweepWind') return HERO_POSES.wpSweep;
    if (m === 'rec') return HERO_POSES.idle;
    return heroPose(!this.onGround ? 'jump' : Math.abs(this.vx) > 0.4 ? 'run' : 'idle', this.t);
  }
  drawBody(ctx, x, white) {
    if (!white) {
      softGlow(ctx, x, this.y - 20, this.phase >= 3 ? 40 + Math.sin(this.t * 0.2) * 4 : 26, '255,206,100', this.phase >= 3 ? 0.3 : 0.14);
      if (this.fly || this.mode === 'flee') Wukong.drawCloud(ctx, { x, y: this.y, facing: this.facing });
    }
    drawHero(ctx, x, this.y, this.facing, this.rig, this.look, { tint: white, grounded: this.onGround, vx: this.vx, vy: this.vy, t: this.t });
    if (!white && this.phase >= 3 && this.t % 4 === 0) FX.burst(x + (Math.random() * 16 - 8), this.y - Math.random() * 30, ['#ffd36b', '#fff2c0'], 1, 0.4, 1, 20, -0.04);
  }
}

// ---------- Haar-Klone des Spielers (Skill "Hundert Haare") ----------
class HairClone {
  constructor(p, i, life, mul) {
    Object.assign(this, { p, i, life, mul, x: p.x - p.facing * (14 + i * 10), y: p.y, facing: p.facing, t: 0, done: false,
      rig: clonePose(HERO_POSES.idle), look: Object.assign({}, WK_LOOK1, { weapon: 'ruyi' }), mode: 'follow', mt: 0, target: null, swings: 0 });
    FX.burst(this.x, this.y - 18, ['#ffd36b', '#fff2c0', '#ffffff'], 14, 2, 2, 22, -0.02);
  }
  update() {
    this.t++;
    const P = this.p;
    if (--this.life <= 0 || P.state === 'dead') { this.done = true; FX.burst(this.x, this.y - 18, ['#ffd36b', '#fff2c0'], 12, 1.8, 2, 20, -0.02); return; }
    if (this.mt > 0) this.mt--;
    const live = e => e && !e.dead && !e.dying && !e.dummy;
    if (!live(this.target) || Math.abs(this.target.x - P.x) > 300) {
      this.target = null; let best = 260;
      for (const e of G.enemies) { const d = Math.abs(e.x - P.x) + Math.abs(e.y - P.y) * 0.5; if (live(e) && !e.held && d < best) { best = d; this.target = e; } }
    }
    const e = this.target;
    if (!e) {                                                   // kein Gegner: neben dir herlaufen
      this.mode = 'follow';
      const tx = P.x - P.facing * (16 + this.i * 12);
      this.x += (tx - this.x) * 0.12; this.y += (P.y - this.y) * 0.3; this.facing = P.facing;
      return;
    }
    if (this.mode === 'follow' || (this.mode === 'idle' && this.mt <= 0)) {             // zum Gegner springen (blitzen)
      const side = this.i % 2 ? 1 : -1;
      FX.burst(this.x, this.y - 18, ['#ffd36b', '#fff2c0'], 6, 1.2, 1, 14, -0.02);
      this.x = clamp(e.x + side * (e.w / 2 + 12), 10, LEVEL.w - 10); this.y = e.y; this.facing = e.x > this.x ? 1 : -1;
      FX.burst(this.x, this.y - 18, ['#ffd36b', '#fff2c0'], 6, 1.2, 1, 14, -0.02);
      this.mode = 'wind'; this.mt = 8 + this.i * 3;
      return;
    }
    if (this.mode === 'wind' && this.mt <= 0) {
      this.mode = 'swing'; this.mt = 8;
      this.facing = e.x > this.x ? 1 : -1;
      const x0 = this.facing > 0 ? this.x - 4 : this.x - 30;
      for (const o of enemiesIn(x0, this.y - 36, 34, 38))
        techHit(P, o, { dmg: P.dmg(3 * this.mul), kx: this.facing * 1.6, ky: -1.6, stun: 22, stop: 2, name: 'Haar-Klon' });
      FX.burst(this.x + this.facing * 16, this.y - 20, ['#ffd36b', '#ffffff'], 3, 1.4, 1, 10, 0);
      return;
    }
    if (this.mode === 'swing' && this.mt <= 0) { this.mode = ++this.swings % 3 ? 'wind' : 'idle'; this.mt = this.mode === 'idle' ? 14 : 12; }
    if (this.mode !== 'follow') this.y = e.y;
  }
  draw(ctx) {
    const pose = this.mode === 'wind' ? HERO_POSES.wpBack : this.mode === 'swing' ? HERO_POSES.wpDownFwd : heroPose(this.mode === 'follow' && Math.abs(this.p.vx) > 0.4 ? 'run' : 'idle', this.t);
    lerpPose(this.rig, pose, 0.45);
    softGlow(ctx, this.x, this.y - 18, 16, '255,210,100', 0.14);
    ctx.globalAlpha = this.life < 40 && (this.life >> 2) % 2 ? 0.35 : 0.8;
    drawHero(ctx, this.x, this.y, this.facing, this.rig, this.look, { grounded: true, t: this.t });
    ctx.globalAlpha = 1;
  }
}

// ---------- Skill-Tree: Großer Weiser ----------
const WEISER_FN = {
  haare: { ki: 40,
    update(p, lv, m, t) {
      p.vx *= 0.7; p.gravity();
      if (t % 4 === 0 && t < 16) FX.burst(p.x + p.facing * 6, p.y - 30, ['#ffd36b', '#fff2c0'], 3, 1.6, 1, 22, -0.03);
      if (t === 16) {
        const gold = Skills.rank('weiser', 'goldhaar'), n = (lv >= 2 ? 3 : 2) + (gold ? 1 : 0);
        for (let i = 0; i < n; i++) G.effects.push(new HairClone(p, i, lv >= 2 ? 720 : 480, gold ? 1.5 : 1));
        G.shake = Math.max(G.shake, 3);
      }
      return t >= 26;
    },
    pose: t => t < 16 ? 'palm' : 'cheer' },
  bann: { ki: 30,
    update(p, lv, m, t) {
      p.vx *= 0.7; p.gravity();
      if (t === 10) {
        const r = lv >= 2 ? 120 : 90;
        for (const e of enemiesIn(p.x - r, p.y - 90, r * 2, 110)) {
          if (e.dummy) continue;
          e.frozen = e.boss ? (lv >= 2 ? 90 : 60) : (lv >= 2 ? 240 : 150); e.bann = true; e.vx = 0; e.vy = 0;
          FX.burst(e.x, e.y - e.h / 2, ['#ffd36b', '#c8202a', '#ffffff'], 10, 1.8, 1, 20, 0);
        }
        m.ring = r; G.shake = Math.max(G.shake, 4);
      }
      return t >= 22;
    },
    draw(ctx, p, lv, m, t) {
      if (t < 10 || !m.ring) return;
      const k = (t - 10) / 12;
      ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#ffd36b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(Math.round(p.x), Math.round(p.y - 4), m.ring * (0.4 + k * 0.6), 10 + k * 8, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1; ctx.lineWidth = 1;
    },
    pose: t => t < 10 ? 'windup' : 'palm' },
  wachsen: { ki: 35,
    update(p, lv, m, t) {
      p.vx *= 0.6; p.gravity();
      if (t === 12) {
        const n = lv >= 2 ? 2 : 1;
        for (let i = 0; i < n; i++) {
          const x = clamp(p.x + p.facing * (56 + i * 52), 16, LEVEL.w - 16);
          G.effects.push(new GiantPillar(x, groundBelow(x, p.y - 30), -30 + i * 10, p, lv >= 2 ? 15 : 12));
        }
      }
      return t >= 30;
    },
    pose: t => t < 12 ? 'wpUp' : 'wpDownFwd' },
};
SKILL_TREES.push({ id: 'weiser', name: 'Großer Weiser', short: 'GROSSER WEISER', col: '#ffd36b', ki: 30,
  unlock: { relic: true, text: 'Ein Geschenk von Sun Wukong' },
  nodes: [
    { id: 'haare', type: 'skill', name: 'Hundert Haare', max: 2, cost: [1, 2], req: [], x: 1, y: 0, ki: 40, fn: WEISER_FN.haare,
      text: ['Du pustest goldene Haare in den Wind: 2 Affen-Klone springen von Gegner zu Gegner und kämpfen 8 Sekunden für dich.', '3 Klone, 12 Sekunden.'] },
    { id: 'bann', type: 'skill', name: 'Bannsiegel', max: 2, cost: [2, 2], req: [['haare', 1]], x: 0, y: 1, ki: 30, fn: WEISER_FN.bann,
      text: ['Ein goldenes Siegel bannt alle Gegner um dich herum 2,5 Sekunden auf der Stelle. Bosse nur 1 Sekunde.', 'Größerer Kreis, 4 Sekunden, Bosse 1,5 Sekunden.'] },
    { id: 'wachsen', type: 'skill', name: 'Wachsender Stab', max: 2, cost: [2, 2], req: [['haare', 1]], x: 2, y: 1, ki: 35, fn: WEISER_FN.wachsen,
      text: ['Dein Stab wächst bis in den Himmel und kracht vor dir herunter. Schleudert alles hoch.', 'Zwei Stäbe hintereinander, mehr Schaden.'] },
    { id: 'feueraugen', type: 'passive', name: 'Feuer-Gold-Augen', max: 1, cost: [2], req: [['bann', 1]], x: 0, y: 2,
      text: ['Gebannte Gegner nehmen 30 % mehr Schaden, und Treffer brechen den Bann nicht.'] },
    { id: 'goldhaar', type: 'passive', name: 'Goldhaar', max: 1, cost: [2], req: [['wachsen', 1]], x: 2, y: 2,
      text: ['Ein Klon mehr, und alle Klone treffen 50 % härter.'] },
    { id: 'himmelsgleich', type: 'passive', name: 'Dem Himmel gleich', max: 1, cost: [4], req: [['feueraugen', 1], ['goldhaar', 1]], x: 1, y: 3,
      text: ['Solange dein Leben über 70 % liegt, machst du 15 % mehr Schaden und um dich glüht eine goldene Aura.'] },
  ] });
SKILL_BY_ID.weiser = SKILL_TREES[SKILL_TREES.length - 1];
for (const n of SKILL_BY_ID.weiser.nodes) { n.tree = 'weiser'; n.key = 'weiser:' + n.id; NODE_BY_KEY[n.key] = n; }
Skills.load();                     // skills.js hat beim Laden nur die alten Trees gekannt: Spielstand neu einlesen
// Bann und "Dem Himmel gleich" greifen in jeden Treffer
{
  const hit0 = hitEnemy;
  hitEnemy = function (e, h, noProc) {
    const P = G.player;
    if (P && Skills.rank('weiser', 'himmelsgleich') && P.hp > P.maxHp * 0.7) h = Object.assign({}, h, { dmg: Math.round(h.dmg * 1.15) });
    if (e.bann && e.frozen > 0 && Skills.rank('weiser', 'feueraugen')) {
      const f = e.frozen; e.frozen = 0;                                      // kein Eisbruch: das Siegel hält
      hit0(e, Object.assign({}, h, { dmg: Math.round(h.dmg * 1.3) }), noProc);
      if (!e.dying && !e.dead) e.frozen = f;
      return;
    }
    return hit0(e, h, noProc);
  };
}

// Gebannte Gegner: goldene statt eisiger Hülle
{
  const draw0 = Enemy.prototype.draw;
  Enemy.prototype.draw = function (ctx) {
    if (!(this.bann && this.frozen > 0)) { if (this.bann) this.bann = false; return draw0.call(this, ctx); }
    const f = this.frozen; this.frozen = 0;
    draw0.call(this, ctx);
    this.frozen = f;
    if (this.drawBody) { ctx.globalAlpha = f < 30 && (f >> 2) % 2 ? 0.2 : 0.42; this.drawBody(ctx, this.x, '#ffd36b'); ctx.globalAlpha = 1; }
  };
}

// ---------- Quests ----------
const W5_QUESTS = {
  wk21: { line: 'wukong', part: 21, from: 'event', name: 'Der Stein erwacht',
    desc: 'Die vier Relikte sind in der Säule. Hoch oben auf der Affenspitze glüht der seltsame Stein. Irgendetwas darin ist wach.',
    goals: [{ t: 'visit', room: 'affenspitze', text: 'Steig hinauf zur Affenspitze' },
      { t: 'stein', text: 'Berühre den glühenden Stein' },
      { t: 'wukong1', text: 'Halte Sun Wukong stand' }],
    reward: { xp: 4000, pts: 1 },
    intro: [[null, 'Der Stein auf der Affenspitze. Ich spüre ihn bis hierher.']],
    outro: [[null, 'Er ist einfach davongeflogen. Mitten im Kampf, auf einer goldenen Wolke, und hat dabei gelacht.'],
      [BUDDHA_VOICE, 'Er ist wach, aber noch nicht ganz er selbst. Fünfhundert Jahre unter meiner Hand, und das Erste, was er sucht, ist sein Stab.'],
      [BUDDHA_VOICE, 'Zur Säule. Schnell.']] },
  wk22: { line: 'wukong', part: 22, from: 'npc', name: 'Der Große Weise',
    desc: 'Sun Wukong ist geflohen und will seinen Stab holen. Ruyi Jingu Bang steht in der Säulenkammer unter dem Affenwald.',
    goals: [{ t: 'visit', room: 'saeulenkammer', text: 'Eile zur Säulenkammer unter dem Affenwald' },
      { t: 'leer', text: 'Sieh nach, wo die Säule stand' },
      { t: 'visit', room: 'blumengipfel', text: 'Steig über die Affenspitze hinauf zum Gipfel' },
      { t: 'wukong2', text: 'Besiege den Großen Weisen, dem Himmel gleich' }],
    reward: { xp: 9000, pts: 3, it: 'jingubang', label: 'Rüstung des Großen Weisen · Skill-Tree Großer Weiser', fn: out => Weiser.gifts(out) },
    outro: [[SUN, 'Hahaha! Genug, genug! Fünfhundert Jahre geschlafen, und als Erstes verliere ich gegen jemanden in meiner eigenen Rüstung.'],
      [SUN, 'Weißt du was? Der Stab hat nicht mich gerufen. Er hat dich gerufen. Vier Relikte lang hat er auf dich gewartet.'],
      [SUN, 'Nimm ihn. Ruyi Jingu Bang gehört dem, der ihn wecken kann. Und nimm die Rüstung auch, mir ist sie nach fünfhundert Jahren unter dem Berg sowieso zu eng.'],
      [SUN, 'Ach, und ein paar Haare von mir. Puste drauf, wenn du Hilfe brauchst. Dann kämpfen hundert von mir an deiner Seite. Na gut, ein paar.'],
      [null, 'Und du? Was machst du jetzt?'],
      [SUN, 'Ich schulde einem alten Mönch noch eine Reise nach Westen. Aber vorher esse ich Pfirsiche. Sehr viele Pfirsiche.']] },
};
for (const id in W5_QUESTS) { const Q = W5_QUESTS[id]; Q.id = id; if (!Q.reward.mon) Q.reward.mon = Math.max(30, Math.round(Q.reward.xp / 3 / 5) * 5); QUESTS[id] = Q; }
for (const Q of Object.values(QUESTS).filter(o => o.line === 'wukong')) {
  Q.total = Object.values(QUESTS).filter(o => o.line === 'wukong').length;
  const nx = Object.values(QUESTS).find(o => o.line === 'wukong' && o.part === Q.part + 1);
  Q.next = nx ? nx.id : undefined;
}
for (const [id, name, tier, how, ok] of [
  ['steinwecker', 'Steinwecker', 'e', 'Sun Wukong aus dem Stein geweckt.', () => Quests.done('wk21')],
  ['grosser_weiser', 'Großer Weiser, dem Himmel gleich', 'l', 'Sun Wukong auf dem Gipfel besiegt.', () => Quests.done('wk22')],
  ['hundert_haare', 'Hundert Haare', 's', 'Den Skill-Tree Großer Weiser gelernt.', () => Skills.unlocked('weiser')],
]) TITLES.push({ id, name, tier, how, ok, col: TITLE_TIERS[tier].col });

// ---------- Sun Wukong als Begleiter nach dem Sieg ----------
ROOM_NPCS.blumengipfel = (ROOM_NPCS.blumengipfel || []).concat([{ id: 'sunwukong', name: SUN, look: WK_LOOK1, c: 44, r: 12, f: -1, when: () => !!Wukong.data().won }]);
ROOM_NPCS.affenspitze = (ROOM_NPCS.affenspitze || []).concat([{ id: 'sunwukong', name: SUN, look: WK_LOOK1, c: 28, r: 12, f: -1, when: () => !!Wukong.data().won }]);
WK_TALK.sunwukong = () => {
  if (!Skills.unlocked('weiser')) {
    Skills.discover('weiser');
    if (Skills.unlocked('weiser')) return Story.talk([SUN, 'Die Haare! Fast vergessen. Hier, puste drauf, wenn es eng wird.']);
    return Story.talk([SUN, 'Deine Haare sind voll mit anderen Künsten. Verlern erst eine, dann geb ich dir meine.']);
  }
  const lines = ['Pfirsiche vom Blumenfruchtberg sind die besten der Welt. Die im Himmelsgarten sind nur größer.',
    'Weißt du, wie man auf einer Wolke schläft? Nein? Schade. Ich auch nicht.',
    'Der Mönch, der mich holen soll, heißt Tang Sanzang. Wenn du ihn siehst, sag ihm, ich komme. Irgendwann.',
    'Ich habe mal meinen Namen aus dem Buch des Todes gestrichen. Seitdem ist die Unterwelt nicht gut auf mich zu sprechen.',
    'Zweiundsiebzig Verwandlungen kann ich. Am liebsten bin ich trotzdem ein Affe.'];
  Story.talk([SUN, lines[(G.frame >> 6) % lines.length]]);
};

// ============================================================
//  Ablauf
// ============================================================
const Weiser = {
  cine: 0, boss: null, ent: null,
  goal(t) { return Westen.curGoal(null, t); },
  load(id) {
    this.cine = 0; this.boss = null; this.ent = null;
    const D = Wukong.data();
    if (id === STONE.room && D.awake && this.goal('wukong1') === 'wk21') this.spawn(1, false);
    if (id === 'blumengipfel' && this.summitOpen() && Quests.active('wk22') && !D.won) this.spawn(2, true);
  },
  spawn(stage, intro) {
    const x = stage === 1 ? STONE.c * TILE + 8 : 52 * TILE + 8, y = 12 * TILE;
    const b = new SunWukong(x, y, stage); b.facing = -1;
    if (intro) { b.intro = true; b.introPose = 'idle'; }
    G.enemies.push(b); Explore.boss = b; this.boss = b;
  },
  fled() {
    const D = Wukong.data(); D.fled = true; D.staff = true; Save.write();
    Quests.on('wukong1');
  },
  won(b) {
    if (!Explore.active) return;
    const D = Wukong.data(); D.won = true;
    Items.gain('affenhaar', 10); Traits.addMon(600);
    Quests.on('boss', { id: 'wukong2' });
    Quests.on('wukong2');
    Wukong.load(Explore.roomId);
    Save.write();
  },
  gifts(out) {
    if (Items.give('grosserweiser', true)) out.push('RÜSTUNG DES GROSSEN WEISEN');
    Skills.discover('weiser');
    if (Skills.unlocked('weiser')) out.push('SKILL-TREE GROSSER WEISER');
    else Story.talk([SUN, 'Meine Haare kriegst du, sobald du Platz für eine neue Kunst hast. Verlern eine und sprich mich dann an.']);
  },
  stoneGoal() { return this.goal('stein') === 'wk21'; },
  summitOpen() { const g = Quests.goal('wk22'); return Quests.done('wk22') || !!(g && (g.t === 'wukong2' || g.room === 'blumengipfel')); },
  // Der Stein zerbricht: kurze Zwischensequenz mit Lichtsäule
  awaken() {
    if (this.cine) return;
    this.cine = 1; G.cutscene = true; Input.block = true;
  },
  update(R, near, press) {
    const id = Explore.roomId, P = G.player, D = Wukong.data(), W = Explore.world();
    if (Quests.done('wk20') && !Quests.known('wk21') && !Story.talking) Quests.start('wk21');
    if (this.summitOpen() && !W.keys.includes('gipfel')) { W.keys.push('gipfel'); Save.write(); }
    // Stein: Nicht-Affen merken jetzt auch etwas
    if (id === STONE.room && !Wukong.isApe() && this.stoneGoal() && near(STONE.c * TILE + 8, STONE.r * TILE, 24) && press()) this.awaken();
    if (this.cine) this.cinema(P, D);
    // leere Säulenkammer
    if (id === PILLAR.room && this.goal('leer') === 'wk22' && near(PILLAR.c * TILE + 8, 12 * TILE, 34) && press()) {
      Story.talk([null, 'Nur noch ein Loch im Boden, rund und tief. Am Rand liegt ein einzelnes goldenes Haar.'],
        [null, 'Es ist warm. Es zeigt nach oben, zum Gipfel des Blumenfruchtbergs.']);
      Quests.on('leer');
    }
    // Gipfel: Vorgespräch, dann Kampf
    const b = this.boss;
    if (b && b.intro && id === 'blumengipfel' && Math.abs(P.x - b.x) < 190 && !Story.talking) {
      if (!this.ent) {
        this.ent = 1;
        if (!D.met2) {
          D.met2 = true; Save.write();
          Story.talk([SUN, 'Da bist du ja! Sieh mal, was ich unten gefunden habe.'],
            [SUN, 'Ruyi Jingu Bang. Dreizehntausendfünfhundert Pfund, und in meiner Hand wie eine Feder.'],
            [SUN, 'Ich bin Sun Wukong, König der Affen, der Große Weise, dem Himmel gleich! Jetzt kämpfen wir richtig!']);
        } else Story.talk([SUN, 'Schon wieder da? Gut! Noch einmal!']);
      } else { b.intro = false; b.active = true; b.facePlayer(); b.go('roar', 80); }
    }
  },
  cinema(P, D) {
    const t = this.cine++, x = STONE.c * TILE + 8, gy = STONE.r * TILE;
    P.vx *= 0.8;
    if (t < 100) { G.shake = Math.max(G.shake, t / 25); if (t % 3 === 0) FX.burst(x + (Math.random() * 30 - 15), gy - Math.random() * 30, ['#ffd36b', '#fff2c0'], 1, 0.6, 1, 30, -0.04); }
    if (t === 100) {
      D.awake = true; Save.write();
      G.shake = 16; G.hitstop = 10;
      FX.burst(x, gy - 16, ['#ffd36b', '#fff2c0', '#ffffff', '#5a5262', '#3a3442'], 90, 4.6, 2, 60, 0);
      this.spawn(1, true); this.boss.introPose = 'land'; this.boss.y = gy; this.boss.facing = P.x < x ? -1 : 1;
    }
    if (t === 140 && this.boss) this.boss.introPose = 'cheer';
    if (t === 170) {
      const mine = Jingu.wearing();
      Story.talk([SUN, 'Hmmmm... AAAAAH! Fünfhundert Jahre! Mein Rücken!'],
        [SUN, mine ? 'Und wer bist du? Du trägst MEINE Rüstung. Die Federn, die Stiefel, alles!' : 'Und wer bist du? Du riechst nach Buddha. Das mag ich gar nicht.'],
        [null, 'Ich habe die vier Relikte zur Säule gebracht. Ich...'],
        [SUN, 'Zur Säule? Dann warst du das, der so laut an meiner Tür geklopft hat!'],
        [SUN, 'Weißt du, was man nach fünfhundert Jahren unter einem Berg als Erstes will? Sich bewegen! Zeig mal, was du kannst!']);
    }
    if (t > 172 && !Story.talking) {
      this.cine = 0; G.cutscene = false; Input.block = false; Input.clear();
      Quests.on('stein');
      const b = this.boss;
      if (b) { b.intro = false; b.active = true; b.facePlayer(); b.go('roar', 60); }
    }
  },
  draw(ctx, R) {
    const id = Explore.roomId, t = G.frame, D = Wukong.data();
    // Lichtsäule und Risse beim Erwachen
    if (id === STONE.room && this.cine) {
      const c = this.cine, x = STONE.c * TILE + 8, gy = STONE.r * TILE;
      if (c < 100) {
        ctx.fillStyle = '#ffe27a';
        for (let i = 0; i < Math.min(6, c / 14); i++) { const a = i * 1.1; ctx.fillRect(Math.round(x - 2 + Math.cos(a) * 6), Math.round(gy - 18 + Math.sin(a) * 9), 1, 4 + (c >> 4)); }
        softGlow(ctx, x, gy - 16, 20 + c * 0.4, '255,214,110', 0.2 + c * 0.004);
      }
      if (c >= 90 && c < 170) {
        const a = c < 100 ? (c - 90) / 10 : Math.max(0, (170 - c) / 70), w = 18 + Math.sin(c * 0.4) * 3;
        ctx.fillStyle = `rgba(255,240,190,${0.75 * a})`; ctx.fillRect(Math.round(x - w / 2), 0, Math.round(w), gy);
        ctx.fillStyle = `rgba(255,255,255,${0.9 * a})`; ctx.fillRect(Math.round(x - w / 6), 0, Math.round(w / 3), gy);
      }
    }
    // leere Säulenkammer: Loch und Haar
    if (id === PILLAR.room && D.staff) {
      const x = PILLAR.c * TILE + 8, gy = 12 * TILE;
      vbox(ctx, x - 14, gy - 3, 28, 3, '#14100e', 0);
      ctx.fillStyle = '#c8962a'; ctx.fillRect(x - 15, gy - 4, 30, 1);
      if (!Quests.done('wk22')) { ctx.fillStyle = (t >> 4) % 2 ? '#ffe27a' : '#ffd36b'; ctx.fillRect(x + 9, gy - 6, 5, 1); ctx.fillRect(x + 13, gy - 7, 2, 1); }
      const P = G.player;
      if (this.goal('leer') === 'wk22' && Math.abs(P.x - x) < 34 && Math.abs(P.y - gy) < 26 && !Story.talking) pixelText(ctx, Story.fmt('{interact} UNTERSUCHEN'), x, gy - 30, '#ffd36b', 'center');
    }
    // Gipfel: Pfirsichbaum-Thron im Hintergrund
    if (id === 'blumengipfel') drawSummit(ctx, t);
    // Bannsiegel über gebannten Gegnern
    for (const e of G.enemies) if (e.bann && e.frozen > 0 && !e.dead) {
      const sx = Math.round(e.x), sy = Math.round(e.y - e.h - 12 + Math.sin(t * 0.15) * 1.5);
      softGlow(ctx, sx, sy + 6, 14, '255,210,100', 0.25);
      vbox(ctx, sx - 4, sy, 8, 11, '#f2e2b0', 0); ctx.fillStyle = '#c8202a';
      ctx.fillRect(sx - 2, sy + 2, 4, 1); ctx.fillRect(sx - 1, sy + 3, 2, 5); ctx.fillRect(sx - 2, sy + 8, 4, 1);
    }
    // goldene Aura: Dem Himmel gleich
    const P = G.player;
    if (Skills.rank('weiser', 'himmelsgleich') && P.hp > P.maxHp * 0.7 && P.state !== 'dead') softGlow(ctx, P.x, P.y - 20, 24 + Math.sin(t * 0.1) * 2, '255,210,100', 0.1);
  },
};
Explore.hooks.push(Weiser);
// Affen dürfen den Stein immer noch berühren: dann erwacht er genauso
{
  const touch0 = Wukong.touchStone;
  Wukong.touchStone = function () { if (Weiser.stoneGoal()) return Weiser.awaken(); return touch0.call(this); };
}
// Ist er wach, bleibt vom Stein nur Geröll
{
  const odd0 = drawOddStone;
  drawOddStone = function (ctx, x, gy, t) {
    if (!(Save.data && Save.data.wk && Save.data.wk.awake)) return odd0(ctx, x, gy, t);
    for (const [dx, w, h, c] of [[-14, 8, 4, '#4a4250'], [-6, 6, 3, '#5a5262'], [3, 9, 5, '#4a4250'], [10, 5, 2, '#625a6a']]) vbox(ctx, x + dx, gy - h, w, h, c, 1);
    ctx.fillStyle = '#ffd36b'; if ((t >> 5) % 3 === 0) ctx.fillRect(Math.round(x), gy - 3, 1, 1);
  };
}
// Gipfel des Blumenfruchtbergs: Wolkenmeer, ein alter Pfirsichbaum und der Steinthron
function drawSummit(ctx, t) {
  const gy = 12 * TILE, cx = 44 * TILE;
  ctx.globalAlpha = 0.55;
  for (let i = 0; i < 9; i++) vbox(ctx, i * 150 - ((t * 0.2) % 150), gy - 8 - (i % 3) * 4, 90, 10, '#fff6ee', 3);
  ctx.globalAlpha = 1;
  vbox(ctx, cx - 14, gy - 22, 28, 22, '#6a6272', 2); vbox(ctx, cx - 18, gy - 34, 8, 34, '#5a5262', 2); vbox(ctx, cx + 10, gy - 34, 8, 34, '#5a5262', 2);
  vbox(ctx, cx - 18, gy - 38, 36, 5, '#7a7282', 2);
  ctx.fillStyle = '#c8202a'; ctx.fillRect(cx - 6, gy - 30, 12, 8); ctx.fillStyle = '#ffd36b'; ctx.fillRect(cx - 4, gy - 28, 8, 1); ctx.fillRect(cx - 4, gy - 25, 8, 1);
}
