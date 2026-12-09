'use strict';
// ============================================================
//  Großmutter Hus Kürbis
//   Kürbisflasche (R): ein paar Schlucke Heilung, an jedem Schrein wieder voll.
//     Weine ändern, was ein Schluck noch tut. Großmutter Hu braut sie und verbessert die Flasche.
//   Skill-Tree Zauberkunst: Wolkenschritt lässt ein Trugbild zurück, Feuerkreis zieht einen Ring aus Flammen.
//   Geister (V): besiegte Bosse wohnen im Kürbis. Mit voller Geistleiste wirst du kurz zu einem.
//   Fokus-Schläge: Runter + schwerer Schlag halten. Treffer und Paraden laden bis zu drei Fokus-Punkte.
// ============================================================

const HU = 'Großmutter Hu';
const HU_LOOK = { name: '', race: 'affe', skin: '#b8925e', hair: '#d8d0c4', outfit: '#5a3a5a', accent: '#d8a040', weapon: 'faust', armor: 'gewand' };
const HU_POS = { room: 'wasservorhang', c: 22, r: 12 };
QUEST_LINES.kuerbis = { name: 'Großmutter Hus Kürbis', col: '#d8a040' };
HERO_POSES.drink = pose(-6, [20, 40], [150, 215], [-10, -4], [12, 4]);
HERO_POSES.drinkUp = pose(-10, [20, 40], [165, 230], [-10, -4], [12, 4]);
HERO_POSES.fokus = pose(14, [60, 140], [70, 150], [-30, -20], [26, 10], 2);

// ---------- Flaschen, Weine, Zauber, Geister ----------
const GOURDS = [null,
  { name: 'Alte Kürbisflasche', n: 3, heal: 0.4, col: '#c8a060' },
  { name: 'Jadekürbis', n: 4, heal: 0.45, col: '#6ac8a0', mats: { schuppe: 6, affenhaar: 6 }, mon: 400 },
  { name: 'Purpurgoldkürbis', n: 5, heal: 0.5, ki: 25, col: '#b86ad8', mats: { stierhorn: 4, affenhaar: 10, eisenerz: 3 }, mon: 900 },
  { name: 'Kürbis der Leere', n: 6, heal: 0.55, ki: 40, col: '#ffd36b' },
];
const BREWS = {
  affenwein: { name: 'Affenwein', col: '#e8c070', k: '酒', desc: 'Heilt. Mehr nicht, aber zuverlässig.' },
  pfirsich: { name: 'Pfirsichwein', col: '#ff9ac0', k: '桃', mats: { affenhaar: 6 }, mon: 200, heal: 0.1, desc: 'Heilt mehr und danach 8 Sekunden lang weiter.' },
  glut: { name: 'Glutwein', col: '#ff7a2a', k: '火', mats: { funke: 6, asche: 4 }, mon: 300, heal: -0.1, desc: 'Heilt etwas weniger. Dafür 20 Sekunden lang 20 % mehr Schaden.' },
  donner: { name: 'Donnertau', col: '#7fd1ff', k: '雷', mats: { fell: 5, seide: 2 }, mon: 300, desc: 'Füllt dazu dein Ki ganz auf.' },
  drachen: { name: 'Drachenwein', col: '#4fbf8f', k: '龍', mats: { schuppe: 8, stierhorn: 3 }, mon: 500, desc: 'Heilt und macht dich 4 Sekunden lang unverwundbar.' },
};
const SPELLS = {
  wolkenschritt: { name: 'Wolkenschritt', col: '#e8f4ff', k: '雲',
    desc: 'Du huschst davon und lässt ein Trugbild zurück. Gegner greifen das Trugbild an. Dein erster Treffer aus dem Nichts macht doppelten Schaden.' },
  feuerkreis: { name: 'Feuerkreis', col: '#ff7a2a', k: '炎',
    desc: 'Ein Ring aus Flammen, 10 Sekunden. Darin nimmst du 30 % weniger Schaden und machst 15 % mehr. Wer den Rand berührt, verbrennt.' },
};
const SPIRITS = {
  nashorn: { name: 'Goldpanzer-Nashorn', move: 'Goldansturm', col: '#e8b43a', k: '犀', text: 'Rennt alles über den Haufen.' },
  feuerfalke: { name: 'Feuerfalke', move: 'Glutsturz', col: '#ff7a2a', k: '隼', text: 'Steigt auf und stürzt sich in einem Feuerball herab.' },
  wolkenhirsch: { name: 'Wolkenhirsch', move: 'Himmelsdonner', col: '#9fd8ff', k: '鹿', text: 'Springt hoch und ruft Blitze auf die Gegner.' },
  berggeist: { name: 'Berggeist', move: 'Fünf-Elemente-Beben', col: '#a8a094', k: '山', text: 'Ein Stampfer, Wellen nach beiden Seiten, Felsen fallen auf die Gegner.' },
  baigujing: { name: 'Knochendämonin', move: 'Knochenschwarm', col: '#f0ece4', k: '骨', text: 'Schwebt und schickt suchende Schädel los.' },
  wukong2: { name: 'Großer Weiser', move: 'Himmelsstab', col: '#ffd36b', k: '聖', text: 'Zwei Riesenstäbe krachen vor dir herunter.' },
};

const Kuerbis = {
  pips: 0, vanish: 0, decoy: null, ambush: false, regen: 0, glut: 0, ring: null, cds: {}, flash: 0,
  data() { const S = Save.data; if (!S) return { lv: 0 }; if (!S.kb) S.kb = { lv: 0, ch: 0, brew: 'affenwein', brews: ['affenwein'], spells: [], spirits: [], spirit: null, sg: 0 }; return S.kb; },
  gourd() { return GOURDS[this.data().lv] || null; },
  fokusOn() { return !!Save.data && (Quests.known('kb3')); },
  refill() { const D = this.data(), g = this.gourd(); if (g) D.ch = g.n; },
  giveTree(out) {
    Skills.discover('zauber');
    if (Skills.unlocked('zauber')) out.push('SKILL-TREE ZAUBERKUNST');
    else Story.talk([HU, 'Deine drei Künste sind schon voll. Verlern eine und sprich mich an, dann zeige ich dir meine Zauber.']);
  },
  capture(id, quiet) {
    const D = this.data();
    if (!SPIRITS[id] || D.spirits.includes(id)) return;
    D.spirits.push(id); if (!D.spirit) D.spirit = id; Save.write();
    if (!quiet) {
      G.msg = { text: 'GEIST GEFANGEN', sub: ('Der ' + SPIRITS[id].name + ' wohnt jetzt in deinem Kürbis').toUpperCase(), t: 220 };
      Items.note('Geist: ' + SPIRITS[id].name, SPIRITS[id].col, true);
    }
    Quests.on('geist');
  },
  // Bosse, die schon vor dem Kürbis besiegt wurden
  catchUp() {
    const W = Save.data.wk || {};
    for (const k of Object.keys(W.beasts || {})) this.capture(k, true);
    if (W.baigu) this.capture('baigujing', true);
    if (W.won) this.capture('wukong2', true);
    const bq = Object.values(QUESTS).find(Q => Q.goals.some(g => g.t === 'berggeist'));
    if (bq && Quests.done(bq.id)) this.capture('berggeist', true);
  },

  // ---------- Eingaben (aus Player.tryActions) ----------
  input(p, full) {
    const D = this.data();
    if (full && D.lv && Input.take('gourd')) { this.drink(p); return true; }
    if (Input.take('spirit') && this.spiritGo(p)) return true;
    return false;
  },
  // ---------- Trinken ----------
  drink(p) {
    const D = this.data();
    if (D.ch <= 0) { FX.num(p.x, p.y - 52, 'LEER', '#8fa3c0'); return; }
    D.ch--; p.setState('trinken'); p.drinkGot = false;
    p.vx *= 0.5;
  },
  tickDrink(p) {
    const dir = p.dirX(), D = this.data(), g = this.gourd(), B = BREWS[D.brew] || BREWS.affenwein;
    p.vx += (dir * p.stats.run * 0.3 - p.vx) * 0.3; p.gravity();
    if (p.st === 12) {
      const total = Math.round(p.maxHp * (g.heal + (B.heal || 0)));
      p.drinkHeal = total; p.drinkGot = true;
      FX.burst(p.x, p.y - 30, [B.col, '#ffffff'], 12, 1.4, 1, 22, -0.03);
      if (g.ki) p.gainKi(g.ki);
      if (D.brew === 'pfirsich') this.regen = 480;
      if (D.brew === 'glut') { this.glut = 1200; FX.num(p.x, p.y - 60, 'GLUT', '#ff7a2a'); }
      if (D.brew === 'donner') p.ki = KI_MAX;
      if (B.fx) B.fx(p);
      if (D.brew === 'drachen') { p.inv = Math.max(p.inv, 240); FX.num(p.x, p.y - 60, 'DRACHENHAUT', '#4fbf8f'); }
      FX.num(p.x, p.y - 52, '+' + total, '#7dff9a');
    }
    if (p.st >= 12 && p.st < 28) p.hp = Math.min(p.maxHp, p.hp + p.drinkHeal / 16);
    if (p.st >= 34) { p.hp = Math.round(p.hp); p.setState('move'); }
  },
  // ---------- Zauber ----------
  cast(p, id, lv) {
    if (id === 'wolkenschritt') {
      const d = Object.create(p);
      Object.assign(d, { x: p.x, y: p.y, vx: 0, vy: 0, state: 'move', inv: 0, decoy: true, rig: clonePose(p.rig), f: p.facing, t0: G.frame,
        hurt() { Kuerbis.popDecoy(true); return true; } });
      this.decoy = d; this.vanish = lv >= 2 ? 360 : 240; this.ambush = lv >= 2 ? 2.5 : 2;
      FX.burst(p.x, p.y - 20, ['#ffffff', '#e8f4ff', '#c8d8f0'], 22, 2.2, 2, 26, -0.02);
      p.dashCd = 0; p.airDash = Math.max(1, p.airDash); p.startDash(); p.inv = Math.max(p.inv, 24);
      return true;
    }
    if (id === 'feuerkreis') {
      const gy = p.onGround ? p.y : groundBelow(p.x, p.y);
      if (this.ring) this.ring.life = Math.min(this.ring.life, this.ring.t + 20);        // nur ein Ring zur Zeit
      this.ring = new FireRing(p.x, gy, lv); G.effects.push(this.ring);
      G.shake = Math.max(G.shake, 5);
    }
    return false;          // Zauber unterbrechen nichts: weiter laufen und schlagen
  },
  popDecoy(hit) {
    if (!this.decoy) return;
    const d = this.decoy; this.decoy = null; this.vanish = 0;
    if (hit && Skills.rank('zauber', 'nebelleib')) {
      for (const e of enemiesIn(d.x - 40, d.y - 50, 80, 56)) hitEnemy(e, { dmg: 4, kx: (Math.sign(e.x - d.x) || 1) * 2, ky: -2, stun: 90, stop: 3, name: 'Nebelleib' });
      FX.burst(d.x, d.y - 20, ['#ffffff', '#e8f4ff', '#c8d8f0'], 36, 3, 3, 40, -0.02);
    }
    FX.burst(d.x, d.y - 20, ['#ffffff', '#e8f4ff'], 16, 2, 2, 20, -0.02);
  },
  inRing(p) { const R = this.ring; return !!(R && !R.done && Math.abs(p.x - R.x) < R.r && Math.abs(p.y - R.gy) < 40); },
  // ---------- Geister ----------
  spiritGo(p) {
    const D = this.data();
    if (!D.spirit) return false;
    if (D.sg < 100) { FX.num(p.x, p.y - 52, 'GEIST ' + Math.floor(D.sg) + ' %', '#c8b8ff'); return false; }
    const S = SPIRITS[D.spirit];
    D.sg = 0;
    if (p.held) { p.held.held = false; p.held.hitstun = 10; p.held = null; }
    p.tech = { T: SPIRIT_FN[D.spirit], lv: 1, m: {}, name: S.move.toUpperCase(), col: S.col };
    p.setState('tech'); p.hitLanded = false; p.tips = []; p.techLabel = 60;
    G.hitstop = Math.max(G.hitstop, 8); G.shake = Math.max(G.shake, 4);
    FX.burst(p.x, p.y - 20, [S.col, '#ffffff', '#c8b8ff'], 30, 3, 2, 30, -0.02);
    return true;
  },
  // ---------- Fokus-Schlag ----------
  tickFokus(p) {
    p.vx *= 0.6; p.gravity();
    if (p.fk.strike) {
      const s = p.st - p.fk.strike;
      if (s === 3) this.fokusHit(p, p.fk.lv);
      if (s >= 20) p.setState('move');
      return;
    }
    const lv = Math.min(Math.floor(this.pips), 1 + Math.floor(p.st / 22));
    if (lv > p.fk.lv) { p.fk.lv = lv; FX.burst(p.x, p.y - 22, ['#ffd36b', '#ffffff'], 8 + lv * 4, 1.6, 1, 16, 0); G.shake = Math.max(G.shake, lv); }
    if (p.st % 3 === 0) FX.burst(p.x + (Math.random() * 30 - 15), p.y - Math.random() * 10, ['#ffd36b', '#fff2c0'], 1, 0.3, 1, 16, -0.08);
    if ((p.st >= 8 && !Input.held('heavy')) || p.st >= 80) { p.fk.strike = p.st; this.pips -= p.fk.lv; }
  },
  fokusHit(p, lv) {
    const f = p.facing, dmg = [0, 14, 20, 34][lv], gy = p.y;
    G.shake = Math.max(G.shake, 4 + lv * 3); G.hitstop = Math.max(G.hitstop, 4 + lv * 2);
    FX.burst(p.x + f * 20, gy - 6, ['#ffd36b', '#ffffff', '#c9b9a6'], 14 + lv * 8, 2 + lv, 2, 26);
    for (const e of enemiesIn(f > 0 ? p.x : p.x - 46, gy - 44, 46, 46))
      techHit(p, e, { dmg: p.dmg(dmg), kx: f * (2 + lv), ky: -2.4 - lv, stun: 40, stop: 4 + lv, name: ['', 'Bodenbrecher', 'Säulenstoß', 'Himmelsbrecher'][lv], launch: lv >= 2 });
    G.effects.push(new Shockwave(p.x + f * 14, gy, f));
    if (lv >= 1) G.effects.push(new Shockwave(p.x - f * 14, gy, -f));
    if (lv >= 2) { const s = new StaffLine(p.x + f * 10, gy - 20, f, 170, 0, 8, p); s.dmg = 16; G.effects.push(s); }
    if (lv >= 3) { const x = clamp(p.x + f * 70, 16, LEVEL.w - 16); G.effects.push(new GiantPillar(x, groundBelow(x, gy - 30), -40, p, 26)); }
    p.techLabel = 45; p.tech = { name: ['', 'BODENBRECHER', 'SÄULENSTOSS', 'HIMMELSBRECHER'][lv], col: '#ffd36b', T: {} };
    Quests.on('fokus');
  },
  // ---------- jedes Bild ----------
  tick() {
    const P = G.player; if (!P || !Save.data) return;
    for (const id in this.cds) if (this.cds[id] > 0) this.cds[id]--;
    if (this.glut > 0) this.glut--;
    if (this.regen > 0) { this.regen--; if (this.regen % 30 === 0 && P.hp > 0) { P.hp = Math.min(P.maxHp, P.hp + Math.max(1, Math.round(P.maxHp * 0.02))); } }
    if (this.vanish > 0) {
      this.vanish--;
      if (P.state === 'dead' || this.vanish <= 0) this.popDecoy();
    }
    if (this.ring && this.ring.done) this.ring = null;
    if (this.ring && this.ring.t % 60 === 59 && this.inRing(P) && Skills.rank('zauber', 'glutherz') && P.hp > 0) { const h = Math.max(1, Math.round(P.maxHp * 0.02)); P.hp = Math.min(P.maxHp, P.hp + h); FX.num(P.x, P.y - 50, '+' + h, '#7dff9a'); }
    if (this.flash > 0) this.flash--;
  },
};
const KB = Kuerbis;

// ---------- Effekte ----------
class FireRing {
  constructor(x, gy, lv = 1) { Object.assign(this, { x, gy, r: lv >= 2 ? 80 : 64, t: 0, life: lv >= 2 ? 840 : 600, done: false, burnT: new Map() }); }
  update() {
    this.t++;
    if (this.t >= this.life) { this.done = true; return; }
    const P = G.player;
    for (const e of G.enemies) {
      if (e.dead || e.dying || e.dummy || Math.abs(e.y - this.gy) > 50) continue;
      const d = Math.abs(e.x - this.x), edge = Math.abs(d - this.r) < 8 + e.w / 2, last = this.burnT.get(e) || -99;
      if (edge && this.t - last >= 20) {
        this.burnT.set(e, this.t);
        hitEnemy(e, { dmg: P.dmg(6), kx: (Math.sign(e.x - this.x) || 1) * 2.6, ky: -2, stun: 18, stop: 2, name: 'Feuerkreis' });
        FX.burst(e.x, e.y - e.h / 2, ['#ff7a2a', '#ffd36b'], 6, 1.4, 1, 14, -0.03);
      } else if (d < this.r - 8 && this.t - last >= 45) {
        this.burnT.set(e, this.t);
        hitEnemy(e, { dmg: P.dmg(3), kx: 0, ky: 0, stun: 6, stop: 1, name: 'Glut' });
      }
    }
  }
  draw(ctx) {
    const a = Math.min(1, this.t / 10, (this.life - this.t) / 30), t = this.t, r = this.r * Math.min(1, t / 8);
    ctx.globalAlpha = a * 0.2; softGlow(ctx, this.x, this.gy - 10, r, '255,120,40', 0.5); ctx.globalAlpha = 1;
    for (let i = 0; i < 40; i++) {
      const an = i / 40 * Math.PI * 2, x = this.x + Math.cos(an) * r, y = this.gy - 2 + Math.sin(an) * 7;
      const h = 4 + ((i * 7 + (t >> 2)) % 5) + (Math.sin(an) > 0 ? 3 : 0);
      ctx.globalAlpha = a * (Math.sin(an) > 0 ? 1 : 0.55);
      ctx.fillStyle = '#c8202a'; ctx.fillRect(Math.round(x) - 1, Math.round(y - h), 3, h);
      ctx.fillStyle = (i + (t >> 3)) % 3 ? '#ff7a2a' : '#ffd36b'; ctx.fillRect(Math.round(x), Math.round(y - h + 1), 1, h - 2);
    }
    ctx.globalAlpha = 1;
    if (t % 3 === 0) { const an = Math.random() * Math.PI * 2; FX.burst(this.x + Math.cos(an) * r, this.gy + Math.sin(an) * 7 - 4, ['#ff7a2a', '#ffd36b'], 1, 0.4, 1, 18, -0.06); }
  }
}
class SpiritBolt {
  constructor(x, gy, p, dmg) { Object.assign(this, { x, gy, p, dmg, t: 0, done: false }); }
  update() {
    this.t++;
    if (this.t === 12) {
      G.shake = Math.max(G.shake, 5);
      for (const e of enemiesIn(this.x - 12, this.gy - 90, 24, 92)) techHit(this.p, e, { dmg: this.p.dmg(this.dmg), kx: 0, ky: -3, stun: 50, stop: 5, name: 'Himmelsdonner' });
      FX.burst(this.x, this.gy - 4, ['#ffffff', '#9fd8ff', '#fff6a0'], 16, 2.4, 1, 16, 0);
    }
    if (this.t > 26) this.done = true;
  }
  draw(ctx) {
    if (this.t < 12) { ctx.fillStyle = `rgba(160,216,255,${0.2 + (this.t >> 1) % 2 * 0.2})`; ctx.fillRect(Math.round(this.x - 6), this.gy - 2, 12, 2); return; }
    const a = 1 - (this.t - 12) / 14;
    ctx.globalAlpha = a; softGlow(ctx, this.x, this.gy - 40, 30, '160,216,255', 0.4);
    let x = this.x, y = this.gy - 200;
    ctx.fillStyle = '#ffffff';
    while (y < this.gy) { const nx = this.x + (Math.random() * 10 - 5), ny = y + 10; ctx.fillRect(Math.round(Math.min(x, nx)), Math.round(y), Math.max(2, Math.round(Math.abs(nx - x))), 11); x = nx; y = ny; }
    ctx.globalAlpha = 1;
  }
}
class SpiritRock {
  constructor(x, gy, delay, p) { Object.assign(this, { x, gy, p, t: -delay, y: gy - 180, vy: 0, done: false, hit: new Set() }); }
  update() {
    this.t++; if (this.t < 0) return;
    this.vy = Math.min(this.vy + 0.5, 9); this.y += this.vy;
    for (const e of enemiesIn(this.x - 9, this.y - 16, 18, 18)) if (!this.hit.has(e)) { this.hit.add(e); techHit(this.p, e, { dmg: this.p.dmg(16), kx: 0, ky: 3, stun: 40, stop: 4, name: 'Felsregen' }); }
    if (this.y >= this.gy) { this.done = true; G.shake = Math.max(G.shake, 3); FX.burst(this.x, this.gy - 4, ['#a8a094', '#6a645c', '#4a7a3a'], 10, 2, 2, 20); }
  }
  draw(ctx) {
    if (this.t < 0) { ctx.fillStyle = 'rgba(20,14,10,0.35)'; ctx.fillRect(Math.round(this.x - 7), this.gy - 1, 14, 1); return; }
    vbox(ctx, this.x - 8, this.y - 14, 16, 14, '#8a8278', 3); ctx.fillStyle = '#4a7a3a'; ctx.fillRect(Math.round(this.x - 6), Math.round(this.y - 14), 7, 2);
  }
}
class SpiritSkull {
  constructor(x, y, p, dir) { Object.assign(this, { x, y, p, vx: dir * 2.5, vy: -1.5, t: 0, done: false, target: null }); }
  update() {
    this.t++;
    if (!this.target || this.target.dead) { let best = 260; this.target = null; for (const e of G.enemies) { const d = Math.hypot(e.x - this.x, e.y - e.h / 2 - this.y); if (!e.dead && !e.dummy && d < best) { best = d; this.target = e; } } }
    const e = this.target;
    if (e) { const dx = e.x - this.x, dy = e.y - e.h / 2 - this.y, d = Math.hypot(dx, dy) || 1; this.vx += (dx / d * 4 - this.vx) * 0.08; this.vy += (dy / d * 4 - this.vy) * 0.08; }
    this.x += this.vx; this.y += this.vy;
    if (this.t % 3 === 0) FX.burst(this.x, this.y, ['#c8b8ff', '#8a2a4a'], 1, 0.3, 1, 12, 0);
    const hit = enemiesIn(this.x - 5, this.y - 5, 10, 10)[0];
    if (hit) { techHit(this.p, hit, { dmg: this.p.dmg(9), kx: Math.sign(this.vx) * 1.5, ky: -1.5, stun: 24, stop: 2, name: 'Knochenschwarm' }); this.done = true; FX.burst(this.x, this.y, ['#f0ece4', '#c8b8ff'], 8, 1.6, 1, 14, 0); }
    if (this.t > 150) this.done = true;
  }
  draw(ctx) {
    const x = Math.round(this.x), y = Math.round(this.y);
    softGlow(ctx, x, y, 8, '200,184,255', 0.3);
    vbox(ctx, x - 3, y - 3, 7, 6, '#f0ece4', 2); ctx.fillStyle = '#8a2a4a'; ctx.fillRect(x - 2, y - 1, 2, 2); ctx.fillRect(x + 1, y - 1, 2, 2);
    ctx.fillStyle = '#c8c0b0'; ctx.fillRect(x - 2, y + 3, 5, 1);
  }
}

// ---------- Geister-Angriffe (als Technik: die Figur verschwindet, der Geist kämpft) ----------
function spiritGlow(ctx, p, col) { softGlow(ctx, p.x, p.y - 24, 40, col, 0.25); }
const SPIRIT_FN = {
  nashorn: { hide: true,
    update(p, lv, m, t) {
      p.inv = Math.max(p.inv, 2); p.gravity();
      if (t < 14) { p.vx *= 0.6; if (t % 4 === 0) FX.dust(p.x - p.facing * 20, p.y, 3); return false; }
      if (t === 14) { m.hit = new Set(); G.shake = Math.max(G.shake, 6); }
      p.vx = p.facing * 6.6;
      if (t % 12 === 0) m.hit.clear();                                  // pflügt durch: alle 12 Bilder trifft er erneut
      for (const e of enemiesIn(p.facing > 0 ? p.x - 10 : p.x - 64, p.y - 48, 74, 48)) if (!m.hit.has(e)) {
        m.hit.add(e); techHit(p, e, { dmg: p.dmg(13), kx: p.facing * 7.5, ky: -3.2, stun: 50, stop: 4, name: 'Goldansturm', launch: true });
      }
      if (t % 3 === 0) FX.dust(p.x - p.facing * 26, p.y, 3);
      if ((t > 18 && p.wall) || t >= 60) { G.shake = Math.max(G.shake, 8); FX.burst(p.x + p.facing * 30, p.y - 20, ['#e8b43a', '#ffffff'], 16, 2.4, 2, 20); p.vx = -p.facing * 1.5; p.hitLanded = false; return true; }
      p.hitLanded = false; return false;
    },
    draw(ctx, p, lv, m, t) { spiritGlow(ctx, p, '232,180,58'); drawNashorn(ctx, p.x, p.y, p.facing, { t, gait: t * 0.6, move: t >= 14, headY: t >= 14 ? 6 : 0, head: t >= 14 ? 3 : 0, rage: true }); },
    pose: () => 'idle' },
  feuerfalke: { hide: true,
    update(p, lv, m, t) {
      p.inv = Math.max(p.inv, 2);
      if (t < 22) { p.vy = -3.4; p.vx *= 0.9; p.onGround = false; return false; }
      if (t === 22) { p.vx = p.facing * 4.6; G.shake = Math.max(G.shake, 3); }
      p.vy = 6.4; p.vx = p.facing * 4.6;
      if (t % 2 === 0) FX.burst(p.x - p.facing * 10, p.y - 14, ['#ff7a2a', '#ffb347', '#ffd36b'], 2, 0.6, 1, 18, -0.04);
      if (p.onGround || t > 70) {
        G.shake = Math.max(G.shake, 10); G.hitstop = Math.max(G.hitstop, 6);
        FX.burst(p.x, p.y - 8, ['#ff7a2a', '#ffd36b', '#ffffff', '#c8202a'], 40, 3.6, 2, 34);
        for (const e of enemiesIn(p.x - 56, p.y - 50, 112, 56)) techHit(p, e, { dmg: p.dmg(30), kx: (Math.sign(e.x - p.x) || 1) * 4, ky: -4.4, stun: 50, stop: 6, name: 'Glutsturz', launch: true });
        G.effects.push(new Shockwave(p.x, p.y, 1), new Shockwave(p.x, p.y, -1));
        p.hitLanded = false; return true;
      }
      return false;
    },
    draw(ctx, p, lv, m, t) { spiritGlow(ctx, p, '255,120,40'); drawFalke(ctx, p.x, p.y, p.facing, { t, fold: t >= 22, fast: t < 22, rage: true }); },
    pose: () => 'idle' },
  wolkenhirsch: { hide: true,
    update(p, lv, m, t) {
      p.inv = Math.max(p.inv, 2); p.gravity(0.6);
      if (t < 10) { p.vx *= 0.7; return false; }
      if (t === 10) { p.vy = -5.6; p.vx = p.facing * 2.4; p.onGround = false; }
      if (t >= 22 && t <= 46 && t % 6 === 4) {
        const used = m.used || (m.used = new Set());
        let tgt = null, best = 220;
        for (const e of G.enemies) { const d = Math.abs(e.x - p.x); if (!e.dead && !e.dummy && !used.has(e) && d < best) { best = d; tgt = e; } }
        const x = tgt ? tgt.x : p.x + p.facing * (40 + t), gy = tgt ? tgt.y : groundBelow(x, p.y - 20);
        if (tgt) used.add(tgt); else used.clear();
        G.effects.push(new SpiritBolt(x, gy, p, 18));
      }
      return t >= 60 && p.onGround || t >= 90;
    },
    draw(ctx, p, lv, m, t) { spiritGlow(ctx, p, '160,216,255'); drawHirsch(ctx, p.x, p.y, p.facing, { t, gait: t * 0.25, move: true, rage: true }); },
    pose: () => 'idle' },
  berggeist: { hide: true,
    update(p, lv, m, t) {
      p.inv = Math.max(p.inv, 2); p.vx *= 0.7; p.gravity();
      if (t === 20) {
        G.shake = Math.max(G.shake, 12); G.hitstop = Math.max(G.hitstop, 6);
        FX.burst(p.x, p.y - 4, ['#a8a094', '#6a645c', '#4a7a3a', '#ffd36b'], 30, 3, 2, 30);
        for (const e of enemiesIn(p.x - 40, p.y - 40, 80, 44)) techHit(p, e, { dmg: p.dmg(18), kx: (Math.sign(e.x - p.x) || 1) * 3, ky: -4, stun: 44, stop: 5, name: 'Fünf-Elemente-Beben', launch: true });
        G.effects.push(new Shockwave(p.x + 10, p.y, 1), new Shockwave(p.x - 10, p.y, -1));
        const near = G.enemies.filter(e => !e.dead && !e.dummy && Math.abs(e.x - p.x) < 180).slice(0, 5);
        near.forEach((e, i) => G.effects.push(new SpiritRock(e.x, e.y, 8 + i * 6, p)));
        for (let i = near.length; i < 3; i++) { const x = p.x + p.facing * (50 + i * 30); G.effects.push(new SpiritRock(x, groundBelow(x, p.y - 20), 8 + i * 6, p)); }
      }
      p.hitLanded = false;
      return t >= 52;
    },
    draw(ctx, p, lv, m, t) { spiritGlow(ctx, p, '200,190,170'); drawBerggeist(ctx, p.x, p.y, p.facing, { t, arm: t < 20 ? -1 : 1, gait: 0 }); },
    pose: () => 'idle' },
  baigujing: { hide: true,
    update(p, lv, m, t) {
      p.inv = Math.max(p.inv, 2); p.vx *= 0.8;
      if (!p.onGround) p.vy *= 0.8; else p.gravity();
      if (t >= 12 && t <= 40 && t % 4 === 0) G.effects.push(new SpiritSkull(p.x + p.facing * 8, p.y - 28 - (t % 8), p, p.facing * (t % 8 ? 1 : -1)));
      p.hitLanded = false;
      return t >= 56;
    },
    draw(ctx, p, lv, m, t) { spiritGlow(ctx, p, '200,184,255'); drawBaigu(ctx, p.x, p.y, p.facing, { t, claw: t >= 12 ? 1 : 0 }); },
    pose: () => 'idle' },
  wukong2: { hide: true,
    update(p, lv, m, t) {
      p.inv = Math.max(p.inv, 2);
      if (t === 2) { p.vy = -5; p.onGround = false; }
      p.vx *= 0.8; p.gravity(0.7);
      for (const [tt, dx] of [[14, 56], [30, 110]]) if (t === tt) { const x = clamp(p.x + p.facing * dx, 16, LEVEL.w - 16); G.effects.push(new GiantPillar(x, groundBelow(x, p.y - 20), -36, p, 30)); }
      p.hitLanded = false;
      return t >= 56;
    },
    draw(ctx, p, lv, m, t) { spiritGlow(ctx, p, '255,210,100'); drawHero(ctx, p.x, p.y, p.facing, p.rig, WK_LOOK2, { grounded: p.onGround, t }); },
    pose: t => t < 14 ? 'wpUp' : 'wpDownFwd' },
};

// ---------- Spieler: neue Zustände und Wirkungen ----------
{
  const PP = Player.prototype;
  const tryA = PP.tryActions, tryC = PP.tryCancel, upd = PP.update, poseF = PP.pose, hurtF = PP.hurt, dmgF = PP.dmg, heavyF = PP.startHeavy, drawF = PP.draw, parryF = PP.parrySuccess;
  PP.tryActions = function () {
    if (Save.data && Explore.active && !G.arena && Kuerbis.input(this, true)) return true;
    return tryA.call(this);
  };
  PP.tryCancel = function (u) {
    if (Save.data && Explore.active && !G.arena && Kuerbis.input(this, false)) return true;
    return tryC.call(this, u);
  };
  PP.update = function () {
    if (this.state === 'trinken') Kuerbis.tickDrink(this);
    else if (this.state === 'fokus') Kuerbis.tickFokus(this);
    upd.call(this);
  };
  PP.pose = function () {
    if (this.state === 'trinken') return this.st < 8 ? 'drink' : 'drinkUp';
    if (this.state === 'fokus') return this.fk.strike ? (this.st - this.fk.strike < 4 ? 'wpUp' : 'wpDownFwd') : 'fokus';
    return poseF.call(this);
  };
  PP.startHeavy = function () {
    if (Kuerbis.fokusOn() && this.onGround && Input.held('down') && Kuerbis.pips >= 1 && !G.arena) {
      this.setState('fokus'); this.fk = { lv: 1, strike: 0 }; this.vx *= 0.3;
      FX.burst(this.x, this.y - 22, ['#ffd36b', '#ffffff'], 10, 1.6, 1, 16, 0);
      return;
    }
    return heavyF.call(this);
  };
  PP.dmg = function (v) {
    let m = 1;
    if (Kuerbis.glut > 0) m *= 1.2;
    if (Kuerbis.inRing(this)) m *= 1.15;
    return dmgF.call(this, v * m);
  };
  PP.hurt = function (dmg, kx, ky, src) {
    if (Kuerbis.inRing(this)) dmg *= 0.7;
    if (this.state === 'fokus' && !(this.inv > 0) && !G.cutscene && !(typeof Admin !== 'undefined' && Admin.god)) {   // Fokus: Schaden ja, Unterbrechen nein
      const d = Math.max(1, Math.round(dmg * 0.6 * (1 - this.stats.def)));
      this.hp = Math.max(1, this.hp - d); this.inv = 30; this.armorFlash = 8;
      FX.num(this.x, this.y - 50, d, '#ff6b6b'); G.shake = Math.max(G.shake, 3);
      return true;
    }
    return hurtF.call(this, dmg, kx, ky, src);
  };
  PP.parrySuccess = function (src) { Kuerbis.pips = Math.min(3, Kuerbis.pips + 1); return parryF.call(this, src); };
  PP.draw = function (ctx) {
    const K = Kuerbis;
    if (K.decoy && Explore.active) {                                  // Trugbild
      const d = K.decoy, a = 0.55 + Math.sin(G.frame * 0.3) * 0.1;
      ctx.globalAlpha = a;
      drawHero(ctx, d.x, d.y, d.f, d.rig, this.look, { grounded: true, t: d.t0, tint: '#e8f4ff' });
      ctx.globalAlpha = 1;
      if (G.frame % 6 === 0) FX.burst(d.x + (Math.random() * 16 - 8), d.y - Math.random() * 30, ['#ffffff', '#e8f4ff'], 1, 0.3, 1, 18, -0.04);
    }
    if (K.vanish > 0) ctx.filter = 'opacity(25%)';
    drawF.call(this, ctx);
    ctx.filter = 'none';
    if (this.state === 'trinken') {                                     // Kürbis an den Lippen
      const g = K.gourd() || GOURDS[1], hx = Math.round(this.x + this.facing * 5), hy = Math.round(this.y - this.h + 8 - (this.st >= 8 ? 2 : 0));
      drawGourd(ctx, hx, hy, g.col, this.facing);
    }
    if (this.state === 'fokus' && !this.fk.strike) softGlow(ctx, this.x, this.y - 20, 14 + this.fk.lv * 8, '255,210,100', 0.15 + this.fk.lv * 0.07);
    if (K.glut > 0 && G.frame % 8 === 0) FX.burst(this.x + (Math.random() * 10 - 5), this.y - 20, ['#ff7a2a', '#ffd36b'], 1, 0.4, 1, 14, -0.05);
  };
}
function drawGourd(ctx, x, y, col, f = 1) {
  vbox(ctx, x - 3, y, 6, 6, col, 2); vbox(ctx, x - 2, y - 4, 4, 4, col, 1);
  ctx.fillStyle = '#c8202a'; ctx.fillRect(x - 2, y - 1, 4, 1);
  ctx.fillStyle = '#5a3a24'; ctx.fillRect(x - 1, y - 5, 2, 1);
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(x - 2 + (f > 0 ? 0 : 3), y + 1, 1, 2);
}

// Treffer laden Fokus und Geist; Hinterhalt aus dem Wolkenschritt
{
  const hit0 = hitEnemy;
  hitEnemy = function (e, h, noProc) {
    const K = Kuerbis, P = G.player, D = Save.data && Save.data.kb;
    if (Skills.rank('zauber', 'zauberfluss') && h.name === 'Feuerkreis') P.gainKi(4);
    if (K.vanish > 0 && K.ambush && !e.dummy && h.name !== 'Feuerkreis' && h.name !== 'Glut') {
      h = Object.assign({}, h, { dmg: Math.round(h.dmg * K.ambush), name: 'Hinterhalt' });
      if (Skills.rank('zauber', 'zauberfluss')) P.gainKi(15);
      K.ambush = false; K.popDecoy();
      FX.num(e.x, e.y - e.h - 18, 'HINTERHALT', '#e8f4ff'); G.hitstop = Math.max(G.hitstop, 8);
    }
    const hpBefore = e.hp;
    const r = hit0(e, h, noProc);
    if (P && D && !e.dummy && Explore.active) {
      const dealt = Math.max(0, hpBefore - Math.max(0, e.hp));
      if (D.spirit && !(P.state === 'tech' && P.tech && SPIRIT_FN[D.spirit] === P.tech.T) && D.sg < 100) {
        D.sg = Math.min(100, D.sg + dealt * 0.5);
        if (D.sg >= 100) { K.flash = 60; FX.num(P.x, P.y - 60, 'GEIST BEREIT', SPIRITS[D.spirit].col); }
      }
      if (K.fokusOn() && P.state === 'attack' && !h.tech) K.pips = Math.min(3, K.pips + (P.mv(P.atk).kind === 'heavy' ? 0.5 : 0.25));
    }
    return r;
  };
}
// Schreine füllen den Kürbis; Bosse wohnen danach darin
{
  const rest0 = Explore.rest, shrine0 = Explore.toShrine, on0 = Quests.on;
  Explore.rest = function () { Kuerbis.refill(); return rest0.apply(this, arguments); };
  Explore.toShrine = function () { Kuerbis.refill(); Kuerbis.pips = 0; return shrine0.apply(this, arguments); };
  Quests.on = function (type, info = {}) {
    if (type === 'boss' && SPIRITS[info.id] && Save.data && Kuerbis.data().lv && Quests.known('kb4')) Kuerbis.capture(info.id);
    return on0.call(this, type, info);
  };
}
// Gegner jagen das Trugbild
{
  const desc = Object.getOwnPropertyDescriptor(Enemy.prototype, 'player');
  Object.defineProperty(Enemy.prototype, 'player', { configurable: true, get() { return Kuerbis.decoy && Kuerbis.vanish > 0 ? Kuerbis.decoy : desc.get.call(this); } });
}

// ---------- Quests ----------
// ---------- Skill-Tree: Zauberkunst (von Großmutter Hu) ----------
const ZAUBER_FN = {
  wolkenschritt: { ki: 30, start(p, lv) { Kuerbis.cast(p, 'wolkenschritt', lv); }, update: () => true, pose: () => 'dash' },
  feuerkreis: { ki: 40,
    start(p, lv) { Kuerbis.cast(p, 'feuerkreis', lv); },
    update(p, lv, m, t) { p.vx *= 0.6; p.gravity(); return t >= 14; },
    pose: t => t < 6 ? 'windup' : 'palm' },
};
SKILL_TREES.push({ id: 'zauber', name: 'Zauberkunst', short: 'ZAUBERKUNST', col: '#ff9a5a', ki: 30,
  unlock: { relic: true, text: 'Von Großmutter Hu in der Wasservorhang-Höhle' },
  nodes: [
    { id: 'wolkenschritt', type: 'skill', name: 'Wolkenschritt', max: 2, cost: [1, 2], req: [], x: 0, y: 0, ki: 30, fn: ZAUBER_FN.wolkenschritt,
      text: ['Du huschst davon und lässt ein Trugbild stehen. Gegner greifen das Trugbild an, 4 Sekunden lang. Dein erster Treffer aus dem Nichts ist ein Hinterhalt mit doppeltem Schaden.', '6 Sekunden, Hinterhalt mit 2,5-fachem Schaden.'] },
    { id: 'feuerkreis', type: 'skill', name: 'Feuerkreis', max: 2, cost: [1, 2], req: [], x: 2, y: 0, ki: 40, fn: ZAUBER_FN.feuerkreis,
      text: ['Ein Ring aus Flammen um dich, 10 Sekunden. Darin nimmst du 30 % weniger Schaden und machst 15 % mehr. Wer den Rand berührt, verbrennt.', 'Größerer Ring, 14 Sekunden.'] },
    { id: 'nebelleib', type: 'passive', name: 'Nebelleib', max: 1, cost: [2], req: [['wolkenschritt', 1]], x: 0, y: 1,
      text: ['Wird dein Trugbild getroffen, zerplatzt es in einer Wolke, die alle Gegner daneben kurz betäubt.'] },
    { id: 'glutherz', type: 'passive', name: 'Glutherz', max: 1, cost: [2], req: [['feuerkreis', 1]], x: 2, y: 1,
      text: ['Im Feuerkreis heilst du jede Sekunde 2 % deines Lebens.'] },
    { id: 'zauberfluss', type: 'passive', name: 'Zauberfluss', max: 1, cost: [3], req: [['nebelleib', 1], ['glutherz', 1]], x: 1, y: 2,
      text: ['Jeder Hinterhalt gibt 15 Ki zurück, jeder Brand am Rand des Feuerkreises 4 Ki.'] },
  ] });
SKILL_BY_ID.zauber = SKILL_TREES[SKILL_TREES.length - 1];
for (const n of SKILL_BY_ID.zauber.nodes) { n.tree = 'zauber'; n.key = 'zauber:' + n.id; NODE_BY_KEY[n.key] = n; }
Skills.load();

const KB_QUESTS = {
  kb1: { line: 'kuerbis', part: 1, from: 'event', name: 'Hus Affenwein',
    desc: 'In der Wasservorhang-Höhle riecht es nach Wein. Irgendwo hinter dem Wasserfall braut jemand.',
    goals: [{ t: 'talk', npc: 'hu', text: 'Sprich mit Großmutter Hu in der Wasservorhang-Höhle' }],
    reward: { xp: 300, label: 'Alte Kürbisflasche', fn: out => { const D = Kuerbis.data(); if (!D.lv) { D.lv = 1; Kuerbis.refill(); Save.write(); out.push('ALTE KÜRBISFLASCHE'); } } },
    intro: [[null, 'Es riecht nach Wein. Süß, schwer, ein bisschen nach Pfirsich.']],
    outro: [[HU, 'Na, wen haben wir denn da? Einen hungrigen Wanderer mit leeren Händen. Setz dich, setz dich.'],
      [HU, 'Seit über fünfhundert Jahren braue ich hier Affenwein. Für den König, für die Kleinen, für jeden, der durch den Wasserfall stolpert.'],
      [HU, 'Hier, nimm diesen alten Kürbis. Er hat schon Schlimmeres gesehen als dich. Drei Schlucke passen hinein.'],
      [HU, 'Trink, wenn es weh tut ({gourd}). An jedem Schrein füllt sich der Kürbis von selbst wieder auf. Frag nicht, wie. Es ist ein guter Kürbis.']] },
  kb2: { line: 'kuerbis', part: 2, from: 'npc', name: 'Ein neuer Wein',
    desc: 'Großmutter Hu kann mehr als Affenwein. Für jeden neuen Wein braucht sie Zutaten von draußen.',
    goals: [{ t: 'brew', text: 'Braue bei Großmutter Hu einen neuen Wein' }],
    reward: { xp: 700, pts: 1, label: 'Skill-Tree Zauberkunst', fn: out => Kuerbis.giveTree(out) },
    intro: [[HU, 'Affenwein heilt. Aber Pfirsichwein heilt weiter, Glutwein macht wütend, und Drachenwein... den trinkt man nur einmal im Jahr.'],
      [HU, 'Bring mir Zutaten, und ich braue dir, was du willst. Sprich mich an, dann zeige ich dir, was ich kann.']],
    outro: [[HU, 'Ahh. Riech mal. So riecht ein guter Wein.'],
      [HU, 'Weißt du, bevor ich Brauerin wurde, war ich die flinkste Diebin am ganzen Berg. Einmal habe ich dem König den Pfirsich aus der Hand geklaut, während er hineinbiss.'],
      [HU, 'Der Trick heißt Wolkenschritt. Du huschst weg und lässt dein Trugbild stehen. Bis sie es merken, stehst du schon hinter ihnen.'],
      [HU, 'Und weil du so nett bist, zeige ich dir auch den Feuerkreis von einem alten Freund aus dem Ofen. Beides steht jetzt in deinem Skill-Baum unter Zauberkunst.']] },
  kb3: { line: 'kuerbis', part: 3, from: 'npc', name: 'Der Fokus-Schlag',
    desc: 'Großmutter Hus Mann war Stabkämpfer. Seine Kunst: erst sammeln, dann alles in einen Schlag legen.',
    goals: [{ t: 'fokus', n: 3, text: 'Lande drei Fokus-Schläge (Runter + schwer halten)' }],
    reward: { xp: 1000, pts: 1, label: 'Jadekürbis', fn: out => { const D = Kuerbis.data(); if (D.lv < 2) { D.lv = 2; Kuerbis.refill(); Save.write(); out.push('JADEKÜRBIS'); } } },
    intro: [[HU, 'Mein Mann, ruhe er in Frieden, hat immer gesagt: Wer wild drauflos schlägt, wird müde. Wer atmet, wird stark.'],
      [HU, 'Jeder Treffer und jede Parade sammelt Fokus, bis zu drei Punkte. Halte Runter und den schweren Schlag ({heavy}), lass los, und alles geht in einen Schlag.'],
      [HU, 'Mit drei Punkten hat er Berge gespalten. Na gut, Hügel. Zeig es mir dreimal.']],
    outro: [[HU, 'Hah! Genau so! Er hätte dich gemocht.'],
      [HU, 'Hier, sein alter Jadekürbis. Vier Schlucke statt drei. Er hätte gewollt, dass jemand daraus trinkt, der ordentlich zuschlägt.']] },
  kb4: { line: 'kuerbis', part: 4, from: 'npc', name: 'Geister im Kürbis',
    desc: 'Ein guter Kürbis fängt mehr als Wein. Wer einen großen Geist besiegt, kann ihn darin mitnehmen.',
    goals: [{ t: 'geist', text: 'Besiege einen großen Boss am Blumenfruchtberg und fange seinen Geist' }],
    reward: { xp: 1600, pts: 2, label: 'Kürbis der Leere', fn: out => { const D = Kuerbis.data(); D.lv = Math.max(D.lv, 4); Kuerbis.refill(); Save.write(); out.push('KÜRBIS DER LEERE'); } },
    intro: [[HU, 'Weißt du, warum mein Kürbis so alt geworden ist? Weil er satt ist. Geister von großen Biestern machen satt.'],
      [HU, 'Besiege einen der Großen: das Nashorn, den Falken, den Hirsch, den Berggeist, die Knochendämonin. Ihr Geist kriecht danach in deinen Kürbis.'],
      [HU, 'Treffer füllen die Geistleiste. Ist sie voll, drück {spirit}, und du bist für einen Augenblick selbst das Biest.']],
    outro: [[HU, 'Spürst du ihn? Er grummelt. Das ist gut, dann fühlt er sich wohl.'],
      [HU, 'Du hast mir genug Freude gemacht für die nächsten hundert Jahre. Nimm meinen besten Kürbis. Der Kürbis der Leere: sechs Schlucke, und er gibt dir auch Ki zurück.']] },
};
for (const id in KB_QUESTS) { const Q = KB_QUESTS[id]; Q.id = id; if (!Q.reward.mon) Q.reward.mon = Math.max(30, Math.round(Q.reward.xp / 3 / 5) * 5); QUESTS[id] = Q; }
for (const Q of Object.values(QUESTS).filter(o => o.line === 'kuerbis')) {
  Q.total = 4;
  const nx = Object.values(QUESTS).find(o => o.line === 'kuerbis' && o.part === Q.part + 1);
  Q.next = nx ? nx.id : undefined;
}
QUEST_TRIGGERS.push({ room: HU_POS.room, q: 'kb1' });
TITLES.push({ id: 'braumeister', name: 'Lieblingsgast der Brauerin', tier: 'e', how: 'Großmutter Hus Questline abgeschlossen.', ok: () => Quests.done('kb4'), col: TITLE_TIERS.e.col });
TITLES.push({ id: 'geisterkuerbis', name: 'Kürbis voller Geister', tier: 'l', how: 'Alle sechs Geister gefangen.', ok: () => !!Save.data && !!Save.data.kb && Save.data.kb.spirits.length >= 6, col: TITLE_TIERS.l.col });

// ---------- Großmutter Hu ----------
ROOM_NPCS[HU_POS.room] = (ROOM_NPCS[HU_POS.room] || []).concat([{ id: 'hu', name: HU, look: HU_LOOK, c: HU_POS.c, r: HU_POS.r, f: 1 }]);
WK_TALK.hu = () => {
  if (Quests.talkTo('hu')) return;
  if (!Kuerbis.data().lv) { Quests.start('kb1'); return; }
  if (Quests.done('kb2') && !Skills.unlocked('zauber')) {
    Skills.discover('zauber');
    if (Skills.unlocked('zauber')) return Story.talk([HU, 'Da! Jetzt ist Platz in deinem Kopf. Wolkenschritt und Feuerkreis, vergiss sie nicht wieder.']);
    return Story.talk([HU, 'Dein Kopf ist voll mit anderen Künsten. Verlern eine, dann zeige ich dir meine Zauber.']);
  }
  UI.openBrew();
};

// ---------- Brauerei-Fenster ----------
Object.assign(UI, {
  openBrew() { G.mode = 'menu'; this.show('pause board shop', () => this.renderBrew(), () => this.resume()); },
  renderBrew() {
    const b = this.box, D = Kuerbis.data(); b.innerHTML = '';
    const head = this.el('div', 'mhead'); head.append(this.el('h2', 'btitle', HU + ' · Brauerei')); b.append(head);
    const g = Kuerbis.gourd();
    b.append(this.el('p', 'note bnote', `Du hast ${Traits.mon} Mon · ${g ? g.name + ', ' + g.n + ' Schlucke, heilt ' + Math.round(g.heal * 100) + ' %' + (g.ki ? ' und ' + g.ki + ' Ki' : '') : 'noch kein Kürbis'}`));
    const icon = (k, col) => { const d = this.el('div', 'gicon'); d.style.setProperty('--tc', col); d.append(this.el('span', null, k)); return d; };
    const mats = (M, mon) => {
      const ul = this.el('ul', 'smats');
      for (const [m, n] of Object.entries(M || {})) { const I = MATERIALS[m], have = Items.count(m); const li = this.el('li', have >= n ? 'ok' : 'no', `${I.name} ${Math.min(have, n)}/${n}`); li.style.setProperty('--mc', I.col); ul.append(li); }
      if (mon) ul.append(this.el('li', Traits.mon >= mon ? 'ok' : 'no', mon + ' Mon'));
      return ul;
    };
    const can = (M, mon) => Object.entries(M || {}).every(([m, n]) => Items.count(m) >= n) && Traits.mon >= (mon || 0);
    const pay = (M, mon) => { for (const [m, n] of Object.entries(M || {})) Items.take(m, n); Traits.addMon(-(mon || 0)); };
    // Weine
    b.append(this.el('h3', 'shead', 'Weine'));
    const gw = this.el('div', 'shopgrid');
    for (const [id, B] of Object.entries(BREWS)) {
      const own = D.brews.includes(id);
      if (B.gift && !own) continue;                                  // Geschenke (Mondwein) kann man nicht brauen
      const c = this.el('div', 'scard' + (D.brew === id ? ' owned' : ''));
      c.append(icon(B.k, B.col));
      const info = this.el('div', 'sinfo'); info.append(this.el('span', 'skind', 'Wein' + (D.brew === id ? ' · im Kürbis' : '')), this.el('b', null, B.name), this.el('span', 'sdesc', B.desc)); c.append(info);
      const row = this.el('div', 'sbuy');
      if (own) {
        if (D.brew === id) row.append(this.el('span', 'sown', '✓ im Kürbis'));
        else row.append(this.btn('Einfüllen', () => { D.brew = id; Save.write(); this.renderBrew(); }, 'btn big'));
      } else {
        row.append(mats(B.mats, B.mon));
        const bt = this.btn('Brauen', () => { if (!can(B.mats, B.mon)) return; pay(B.mats, B.mon); D.brews.push(id); D.brew = id; Save.write(); Items.note(B.name, B.col, true); Quests.on('brew'); this.renderBrew(); }, 'btn big');
        bt.disabled = !can(B.mats, B.mon); row.append(bt);
      }
      c.append(row); gw.append(c);
    }
    b.append(gw);
    // Kürbis verbessern
    const nx = GOURDS[D.lv + 1];
    if (nx && nx.mats) {
      b.append(this.el('h3', 'shead', 'Kürbis'));
      const gk = this.el('div', 'shopgrid'), c = this.el('div', 'scard');
      c.append(icon('瓢', nx.col));
      const info = this.el('div', 'sinfo'); info.append(this.el('span', 'skind', 'Kürbisflasche · Stufe ' + (D.lv + 1)), this.el('b', null, nx.name), this.el('span', 'sdesc', `${nx.n} Schlucke, heilt ${Math.round(nx.heal * 100)} %` + (nx.ki ? `, gibt ${nx.ki} Ki` : '') + '.')); c.append(info);
      const row = this.el('div', 'sbuy'); row.append(mats(nx.mats, nx.mon));
      const bt = this.btn('Tauschen', () => { if (!can(nx.mats, nx.mon)) return; pay(nx.mats, nx.mon); D.lv++; Kuerbis.refill(); Save.write(); Items.note(nx.name, nx.col, true); this.renderBrew(); }, 'btn big');
      bt.disabled = !can(nx.mats, nx.mon); row.append(bt); c.append(row); gk.append(c); b.append(gk);
    }
    this.spiritPanel(b, () => this.renderBrew());
  },
  spiritPanel(b, rerender) {
    const D = Kuerbis.data();
    if (!D.spirits.length) return;
    b.append(this.el('h3', 'shead', 'Geister im Kürbis'));
    const gs = this.el('div', 'shopgrid');
    for (const id of D.spirits) {
      const S = SPIRITS[id], c = this.el('div', 'scard' + (D.spirit === id ? ' owned' : ''));
      const ic = this.el('div', 'gicon'); ic.style.setProperty('--tc', S.col); ic.append(this.el('span', null, S.k)); c.append(ic);
      const info = this.el('div', 'sinfo'); info.append(this.el('span', 'skind', 'Geist · ' + S.name), this.el('b', null, S.move), this.el('span', 'sdesc', S.text)); c.append(info);
      const row = this.el('div', 'sbuy');
      if (D.spirit === id) row.append(this.el('span', 'sown', '✓ gewählt'));
      else row.append(this.btn('Wählen', () => { D.spirit = id; D.sg = 0; Save.write(); rerender(); }, 'btn big'));
      c.append(row); gs.append(c);
    }
    b.append(gs);
  },
});
// Im Inventar: Kürbis, Zauber und Geister
{
  const inv0 = UI.invTab;
  UI.invTab = function (body) {
    inv0.call(this, body);
    const D = Kuerbis.data(); if (!D.lv) return;
    const g = Kuerbis.gourd(), B = BREWS[D.brew];
    const p = this.panel('Kürbis und Zauber');
    p.append(this.el('p', 'note', `${g.name}: ${D.ch} / ${g.n} Schlucke ${B.name} (Taste ${actionKey('gourd')}). Weine wechselst du bei Großmutter Hu.`));
    if (Kuerbis.fokusOn()) p.append(this.el('p', 'note', 'Fokus-Schlag: Runter und schweren Schlag halten. Treffer und Paraden laden bis zu drei Punkte.'));
    body.append(p);
    const wrap = this.el('div', null); this.spiritPanel(wrap, () => this.renderPause()); body.append(wrap);
  };
}
// Platzhalter in Texten ({gourd}, {spirit})
{
  const fmt0 = Story.fmt;
  Story.fmt = function (s) { return fmt0.call(this, String(s).replace(/\{(gourd|spirit)\}/g, (m, a) => actionKey(a))); };
}

// ---------- Ablauf in der Welt ----------
Explore.hooks.push({
  load(id) {
    Kuerbis.popDecoy(); Kuerbis.ring = null;
    if (Save.data && Kuerbis.data().lv && Quests.known('kb4')) Kuerbis.catchUp();
  },
  update() {
    Kuerbis.tick();
    if (Quests.active('kb4') && Kuerbis.data().spirits.length) Quests.on('geist');
  },
  draw(ctx) {
    if (Explore.roomId !== HU_POS.room) return;
    const x = HU_POS.c * TILE + 8, gy = HU_POS.r * TILE, t = G.frame;
    for (const [dx, w, h, col] of [[-26, 14, 18, '#7a4a2a'], [-12, 12, 14, '#8a5a34'], [18, 16, 20, '#6a3a24']]) {   // Weinkrüge
      vbox(ctx, x + dx, gy - h, w, h, col, 3); ctx.fillStyle = '#c8202a'; ctx.fillRect(x + dx + 2, gy - h + 3, w - 4, 3);
      ctx.fillStyle = '#ffd36b'; ctx.fillRect(x + dx + w / 2 - 1, gy - h + 4, 2, 1);
    }
    drawGourd(ctx, x + 40, gy - 6, '#c8a060');
    if (t % 40 === 0) FX.burst(x - 20, gy - 18, ['#f2e2c0'], 1, 0.2, 1, 40, -0.03);
  },
  hud(ctx) {
    const D = Kuerbis.data(), P = G.player; if (!Save.data || G.arena) return;
    const any = D.lv || D.spirits.length;
    if (!any) return;
    let x = 8; const y = VH - 44;
    if (D.lv) {                                                         // Kürbis + Schlucke
      const g = Kuerbis.gourd(), B = BREWS[D.brew];
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x, y, 30, 16);
      drawGourd(ctx, x + 7, y + 7, D.ch ? g.col : '#4a4050');
      ctx.fillStyle = B.col; ctx.fillRect(x + 4, y + 13, 7, 1);
      for (let i = 0; i < g.n; i++) { ctx.fillStyle = i < D.ch ? '#ffd36b' : '#3a2a4a'; ctx.fillRect(x + 14 + (i % 3) * 5, y + 3 + Math.floor(i / 3) * 5, 3, 3); }
      pixelText(ctx, actionKey('gourd').slice(0, 1), x + 26, y + 10, '#8a7a6a');
      x += 34;
    }
    if (D.spirit) {                                                    // Geistleiste
      const S = SPIRITS[D.spirit], full = D.sg >= 100;
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x, y, 34, 16);
      vbox(ctx, x + 3, y + 3, 9, 9, full && (G.frame >> 3) % 2 ? '#ffffff' : S.col, 2);
      ctx.fillStyle = '#2a2448'; ctx.fillRect(x + 15, y + 11, 16, 2);
      ctx.fillStyle = full ? '#c8b8ff' : '#8a7ac8'; ctx.fillRect(x + 15, y + 11, Math.round(16 * D.sg / 100), 2);
      pixelText(ctx, actionKey('spirit').slice(0, 1), x + 18, y + 2, full ? '#ffffff' : '#5a5060');
      if (full) softGlow(ctx, x + 8, y + 8, 12, '200,184,255', 0.2 + Math.sin(G.frame * 0.2) * 0.1);
    }
    if (Kuerbis.fokusOn()) {                                           // Fokus-Punkte neben dem Ki
      for (let i = 0; i < 3; i++) {
        const fx = 112 + i * 7, fy = 28, f = Math.min(1, Math.max(0, Kuerbis.pips - i));
        ctx.fillStyle = '#2a2040'; ctx.fillRect(fx, fy - 2, 5, 5);
        ctx.fillStyle = f >= 1 ? '#ffd36b' : '#7a5a2a'; ctx.fillRect(fx + 1, fy + 2 - Math.round(4 * f), 3, Math.round(4 * f));
      }
    }
  },
});
