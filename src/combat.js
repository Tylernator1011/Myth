'use strict';
// ============================================================
//  Kampf: Treffer, Kombo-Zähler, Traits und ihre Effekte
// ============================================================

// Traits verändern, wie sich deine Kombos verhalten. Man hat 2 Plätze.
const TRAITS = [
  { id: 'garuda', name: 'Garuda-Schwingen', col: '#4aa3df',
    desc: 'Gegner, die du mit dem Uppercut oder Himmelswurf hochschleuderst, fallen viel langsamer. Mehr Zeit für Luftkombos.' },
  { id: 'oni', name: 'Oni-Beben', col: '#d9473b',
    desc: 'Dein Downslam trifft weiter und schickt Schockwellen über den Boden.' },
  { id: 'kitsune', name: 'Kitsune-Schritt', col: '#f08a3c',
    desc: 'Dashen durch Gegner verletzt sie und hinterlässt Fuchsfeuer, das weiter brennt.' },
  { id: 'leigong', name: 'Leigongs Funke', col: '#e8d44d',
    desc: 'Jeder 5. Treffer einer Kombo ruft einen Blitz auf dein Ziel herab.' },
];
const TRAIT_SLOTS = 3;

const Combo = {
  count: 0, timer: 0, moves: new Set(), dmg: 0, best: 0, last: '', lastT: 0,
  add(name, dmg) {
    this.count++; this.timer = Math.round(110 * (1 + Traits.get('comboTime') / 100)); this.moves.add(name); this.dmg += dmg;
    this.last = name; this.lastT = 50;
    if (this.count > this.best) this.best = this.count;
  },
  tick() { if (this.timer > 0 && --this.timer === 0) this.reset(); if (this.lastT > 0) this.lastT--; },
  reset() { this.count = 0; this.timer = 0; this.moves.clear(); this.dmg = 0; },
  // Stil-Note: viele Treffer UND viele verschiedene Moves
  grade() {
    const s = this.count + this.moves.size * 3;
    return s >= 45 ? 'S' : s >= 30 ? 'A' : s >= 18 ? 'B' : s >= 10 ? 'C' : s >= 4 ? 'D' : '';
  },
};

function hitEnemy(e, h, noProc) {
  if (e.dead) return;
  // Eingefroren (Frosthauch): mehr Schaden mit Passiv, harter Treffer zerbricht das Eis
  if (e.frozen > 0) {
    if (Skills.has('yuki', 2)) h = Object.assign({}, h, { dmg: Math.round(h.dmg * 1.25) });
    if (h.dmg >= 8 || h.launch) {
      e.frozen = 0;
      h = Object.assign({}, h, { dmg: h.dmg + 4, name: 'Eisbruch' });
      FX.burst(e.x, e.y - e.h / 2, ['#dff4ff', '#9fd8ff', '#ffffff'], 18, 2.8, 2, 26);
    }
  }
  const P = G.player;
  h = Traits.hit(e, h);
  if (e.boss && !(e.stagger > 0)) {
    // Boss: unaufhaltsam, aber jeder Treffer zermürbt seine Haltung
    e.hp -= h.dmg; e.flash = 5; e.poise += h.dmg * Traits.poiseMul();
    if (e.poise >= e.poiseMax && e.hp > 0) e.breakPoise();
  } else {
    e.hp -= h.dmg; e.flash = 5; e.hitstun = h.stun;
    e.mode = e.boss ? 'kneel' : 'walk'; e.mt = 0; e.hitDone = true;
    e.vx = h.kx * e.kbMul;
    e.vy = h.ky < 0 ? h.ky * e.kbMul : h.ky;
    if (h.ky < -1) e.onGround = false;
    if (!e.onGround) e.juggle++;
    if (h.ky > 0) e.bounce = true;
  }
  if (h.launch && G.hasTrait('garuda')) e.float = 80;
  if (e.hp <= 0 && !e.dummy) { e.dying = true; e.frozen = 0; }
  G.hitstop = Math.max(G.hitstop, Math.round((h.stop || 3) * 0.7));   // kurzer Treffer-Stopp: spürbar, bremst aber nicht
  G.shake = Math.max(G.shake, (h.stop || 3) > 5 ? 4 : 2);
  const cy = e.y - e.h / 2;
  FX.burst(e.x, cy, ['#ffffff', '#ffe27a', '#ff9d5c'], 6 + h.dmg, 2.6, 1, 10, 0);
  FX.burst(e.x, cy, e.colors, 3, 1.6, 2, 26);
  FX.num(e.x + (Math.random() * 8 - 4), e.y - e.h - 8, h.dmg, h.crit ? '#ff9d2a' : h.dmg >= 9 ? '#ffd54a' : '#ffffff');
  Combo.add(h.name, h.dmg);
  if (!e.dummy && typeof Quests !== 'undefined') Quests.on('combo', { n: Combo.count });
  if (e.dummy) { e.comboDmg = Combo.dmg; e.idleT = 0; }
  // Skill-Trees: Ki (nur normale Treffer laden auf), Erfahrung, Freischalt-Zähler, Passive
  if (P) {
    if (!h.tech) P.gainKi(KI_PER_HIT * Skills.kiMul() * Traits.kiHitMul());
    Traits.afterHit(e, h);
    if (!P.onGround) Skills.track('airHits');
    Skills.track('combo', Combo.count, true);
    if (Combo.grade() === 'S') Skills.track('styleS', 1, true);
    if (Skills.has('gumiho', 2) && Combo.count % 5 === 0 && P.hp > 0) {
      P.hp = Math.min(P.maxHp, P.hp + 2);
      FX.num(P.x, P.y - 52, '+2', '#7dff9a');
    }
  }
  if (!noProc && G.hasTrait('leigong') && Combo.count % 5 === 0) G.effects.push(new Lightning(e));
  if (!noProc && Traits.get('relic.gozan') && Combo.count % 10 === 0 && !e.dummy) {    // Kriegshorn des Gōzan
    G.effects.push(new Shockwave(e.x, e.y, 1), new Shockwave(e.x, e.y, -1));
    FX.num(e.x, e.y - e.h - 24, 'KRIEGSHORN', '#c9a24a'); G.shake = Math.max(G.shake, 4);
  }
}

// ---------- Trait-Effekte ----------
class Shockwave {
  constructor(x, y, dir) { Object.assign(this, { x, y, dir, t: 0, hit: new Set(), done: false }); }
  update() {
    this.t++; this.x += this.dir * 3.4;
    for (const e of G.enemies) {
      if (e.dead || e.held || this.hit.has(e)) continue;
      if (Math.abs(e.x - this.x) < 9 && Math.abs(e.y - this.y) < 10) {
        this.hit.add(e);
        hitEnemy(e, { dmg: 5, kx: this.dir * 2, ky: -3.8, stun: 32, stop: 3, name: 'Beben' });
      }
    }
    if (this.t > 28 || this.x < 0 || this.x > LEVEL.w) this.done = true;
  }
  draw(ctx) {
    const h = 4 + ((this.t * 3) % 7);
    vbox(ctx, this.x - 3, this.y - h, 6, h, '#a08a72', 2);
    vbox(ctx, this.x - this.dir * 7 - 2, this.y - h + 3, 4, h - 3, '#8a7660', 1);
  }
}

class FoxFire {
  constructor(x, y) { Object.assign(this, { x, y, t: 0, done: false }); }
  update() {
    this.t++;
    if (this.t % 15 === 0) {
      for (const e of G.enemies) {
        if (e.dead || e.held) continue;
        if (overlap(this.x - 7, this.y - 16, 14, 16, e.x - e.w / 2, e.y - e.h, e.w, e.h)) {
          hitEnemy(e, { dmg: 2, kx: 0, ky: e.onGround ? 0 : -1.4, stun: 16, stop: 1, name: 'Fuchsfeuer' });
        }
      }
    }
    if (this.t > 80) this.done = true;
  }
  draw(ctx) {
    const f = this.t, h = 6 + Math.sin(f * 0.5) * 2, a = this.t > 60 ? (80 - this.t) / 20 : 1;
    ctx.globalAlpha = a;
    vbox(ctx, this.x - 3, this.y - h, 6, h, '#3fa9f5', 1);
    vbox(ctx, this.x - 2 + Math.sin(f * 0.7), this.y - h - 3, 3, 3, '#bfe9ff', 1);
    ctx.globalAlpha = 1;
  }
}

class Lightning {
  // o: Werte für Techniken (Raijin-Trommel), sonst der Trait-Blitz
  constructor(e, o) { Object.assign(this, { e, x: e.x, t: 0, done: false, pts: [], o: Object.assign({ dmg: 7, ky: -3.4, stun: 32, name: 'Blitz' }, o) }); }
  update() {
    this.t++;
    if (!this.e.dead) this.x = this.e.x;
    if (this.t === 8 && !this.e.dead) {
      const o = this.o;
      hitEnemy(this.e, { dmg: o.dmg, kx: 0, ky: o.ky, stun: o.stun, stop: 6, name: o.name, tech: o.tech, launch: o.tech }, true);
      G.shake = Math.max(G.shake, 6);
      let x = this.x; this.pts = [];
      for (let y = 0; y < this.e.y; y += 6) { this.pts.push([x, y]); x += (Math.random() - 0.5) * 10; }
      this.pts.push([this.x, this.e.y - this.e.h / 2]);
    }
    if (this.t > 20) this.done = true;
  }
  draw(ctx) {
    if (this.t < 8) {
      if (this.t % 2) { ctx.fillStyle = '#fff6a0'; ctx.fillRect(Math.round(this.x) - 1, 6, 2, 4); }
      return;
    }
    if (this.t > 14) return;
    for (let i = 0; i < this.pts.length - 1; i++) {
      const [x1, y1] = this.pts[i], [x2, y2] = this.pts[i + 1];
      ctx.fillStyle = '#e8d44d'; ctx.fillRect(Math.round(Math.min(x1, x2)) - 1, y1, Math.abs(x2 - x1) + 3, y2 - y1 + 1);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x1), y1, 1, y2 - y1 + 1);
    }
  }
}

// ---------- Wellen ----------
const WAVES = [
  ['kappa'], ['kappa', 'kappa'], ['oni'], ['kappa', 'oni'],
  ['kappa', 'kappa', 'oni'], ['oni', 'oni'], ['kappa', 'kappa', 'kappa', 'oni'],
];
function spawnWave() {
  G.wave++;
  const list = WAVES[(G.wave - 1) % WAVES.length];
  const scale = 1 + Math.floor((G.wave - 1) / WAVES.length) * 0.4;
  list.forEach((k, i) => {
    const side = i % 2 ? -1 : 1;
    const x = clamp(G.player.x + side * (140 + i * 24), 30, LEVEL.w - 30);
    const e = k === 'oni' ? new Oni(x, 20) : new Kappa(x, 20);
    e.hp = e.maxHp = Math.round(e.maxHp * scale);
    G.enemies.push(e);
  });
  G.msg = { text: 'WELLE ' + G.wave, t: 90 };
}
function updateWaves() {
  const alive = G.enemies.some(e => !e.dummy && !e.dead);
  if (alive) { G.waveT = 0; return; }
  if (++G.waveT > 100) { G.waveT = 0; spawnWave(); }
}
