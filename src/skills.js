'use strict';
// ============================================================
//  Skill-Trees
//
//  - Jeder Tree wird auf eigene Weise freigeschaltet (Gegner besiegen, Würfe, Kombos …).
//  - Man lernt bis zu 3 Trees gleichzeitig (Tasten U / I / O).
//  - Gelernte Trees steigen durch Kämpfen auf (Stufe 1-3):
//      Stufe 1 = Technik, Stufe 2 = Passiv, Stufe 3 = Meisterform der Technik.
//  - Legt man einen Tree ab, sind seine Attacken und Passive weg. Die Stufe bleibt gespeichert.
//  - Techniken kosten Ki. Ki sammelt man durch normale Treffer.
// ============================================================

const SKILL_SLOTS = 3;
const SKILL_KEYS = ['U', 'I', 'O'];
const SKILL_XP = [0, 150, 400];          // XP, ab der Stufe 1 / 2 / 3 erreicht ist
const SKILL_PLANNED = 50;                 // so viele Trees soll das fertige Spiel haben
const KI_MAX = 100, KI_PER_HIT = 4;

// ---------- Hilfen für Techniken ----------
function techHit(p, e, h) { hitEnemy(e, Object.assign({ tech: true }, h)); p.hitLanded = true; }
function enemiesIn(x, y, w, h) {
  return G.enemies.filter(e => !e.dead && !e.held && overlap(x, y, w, h, e.x - e.w / 2, e.y - e.h, e.w, e.h));
}
function techPhys(p, airG) {
  if (p.onGround) { p.vx *= 0.8; p.gravity(); }
  else { p.vx *= 0.92; p.gravity(airG); }
}

const SKILL_TREES = [
  // ---------- Sonnenrad (Startertree) ----------
  { id: 'sonne', name: 'Sonnenrad', short: 'SONNENRAD', myth: 'Japan · Amaterasu', col: '#f2a93b', ki: 25,
    unlock: { stat: 'chapter1', n: 1, text: 'Rette das Dorf Kirihara' },
    lv: ['Technik Sonnenscheibe: wirft eine glühende Scheibe, die durch alle Gegner fliegt.',
         'Passiv Morgenröte: Ki lädt sich 40 % schneller.',
         'Meisterform: Die Scheibe kehrt wie ein Bumerang zurück und trifft noch einmal.'],
    start(p) { p.vy = Math.min(p.vy, 0.5); },
    update(p, lv, m, t) {
      techPhys(p, 0.3);
      if (t === 6) G.effects.push(new SunDisc(p.x + p.facing * 12, p.y - 26, p.facing, lv >= 3));
      return t >= 18;
    },
    pose: t => t < 6 ? 'windup' : 'palm' },

  // ---------- Raijin-Trommel ----------
  { id: 'raijin', name: 'Raijin-Trommel', short: 'RAIJIN-TROMMEL', myth: 'Japan · Donnergott', col: '#e8d44d', ki: 30,
    unlock: { stat: 'kills', n: 10, text: 'Besiege 10 Gegner' },
    lv: ['Technik Donnerkeil: ein Blitz trifft den nächsten Gegner und schleudert ihn hoch.',
         'Passiv Donnerschritt: Dashen durch Gegner verpasst ihnen einen Schlag.',
         'Meisterform: Drei Blitze auf drei verschiedene Gegner.'],
    update(p, lv, m, t) {
      techPhys(p, 0.2);
      if (t === 8) {
        const list = G.enemies.filter(e => !e.dead && !e.held && Math.abs(e.x - p.x) < 170)
          .sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x)).slice(0, lv >= 3 ? 3 : 1);
        if (!list.length) FX.num(p.x, p.y - 52, '?', '#e8d44d');
        for (const e of list) G.effects.push(new Lightning(e, { dmg: p.dmg(9), ky: -4.6, stun: 50, name: 'Donnerkeil', tech: true }));
        if (list.length) p.hitLanded = true;
        G.shake = Math.max(G.shake, 3);
        FX.burst(p.x, p.y - 44, ['#fff6a0', '#e8d44d'], 10, 1.6, 1, 14, 0);
      }
      return t >= 24;
    },
    pose: t => t < 8 ? 'windup' : 'upper' },

  // ---------- Wolkenreiter ----------
  { id: 'wolke', name: 'Wolkenreiter', short: 'WOLKENREITER', myth: 'China · Sun Wukong', col: '#bcd7f5', ki: 20,
    unlock: { stat: 'airHits', n: 30, text: 'Lande 30 Treffer in der Luft' },
    lv: ['Technik Wolkenstoß: rast auf einer Wolke nach vorn, trifft alles auf dem Weg, auch in der Luft.',
         'Passiv Himmelsschritt: ein zusätzlicher Sprung in der Luft.',
         'Meisterform: Der Wolkenstoß schleudert Gegner hoch, ideal als Kombo-Start.'],
    start(p, lv, m) { p.inv = Math.max(p.inv, 16); p.vy = 0; m.hit = new Set(); FX.burst(p.x, p.y - 8, ['#ffffff', '#dfe9ff'], 10, 1.5, 2, 20, 0); },
    update(p, lv, m, t) {
      if (t < 14) {
        p.vx = p.facing * 7; p.vy = 0;
        if (t % 2 === 0) FX.burst(p.x - p.facing * 6, p.y - 3, ['#ffffff', '#e6eefc'], 2, 0.5, 3, 22, -0.01);
        for (const e of enemiesIn(p.x - 9, p.y - 40, 18, 42)) {
          if (m.hit.has(e)) continue;
          m.hit.add(e);
          techHit(p, e, lv >= 3
            ? { dmg: p.dmg(6), kx: p.facing * 0.8, ky: -5.2, stun: 50, stop: 4, name: 'Wolkenstoss', launch: true }
            : { dmg: p.dmg(6), kx: p.facing * 2.4, ky: -2, stun: 30, stop: 4, name: 'Wolkenstoss' });
        }
        return false;
      }
      if (t === 14 && !p.onGround) p.airJumps = Math.max(p.airJumps, 1);
      p.vx *= 0.6; p.gravity(0.5);
      return t >= 20;
    },
    pose: () => 'dash' },

  // ---------- Naga-Fesseln ----------
  { id: 'naga', name: 'Naga-Fesseln', short: 'NAGA-FESSELN', myth: 'Indien · Südostasien', col: '#6fbf5a', ki: 25,
    unlock: { stat: 'throws', n: 5, text: 'Wirf 5 Gegner' },
    lv: ['Technik Schlangenpeitsche: eine Schlange packt den ersten Gegner und zieht ihn in deinen Griff.',
         'Passiv Würgegriff: Würfe machen 50 % mehr Schaden.',
         'Meisterform: längere Peitsche, sie schlägt zusätzlich alle Gegner auf ihrem Weg.'],
    start(p, lv, m) { m.len = 0; m.target = null; m.hit = new Set(); },
    update(p, lv, m, t) {
      techPhys(p, 0.25);
      const R = lv >= 3 ? 150 : 105, f = p.facing, hy = p.y - 28;
      if (!m.target) {
        if (t >= 4 && t < 16) {
          m.len = Math.min(R, m.len + R / 8);
          const x0 = f > 0 ? p.x + 6 : p.x - 6 - m.len;
          for (const e of enemiesIn(x0, hy - 7, m.len, 14)) {
            if (m.hit.has(e)) continue;
            m.hit.add(e);
            if (!m.target && e.grabbable) {
              m.target = e; m.len = Math.abs(e.x - p.x);
              techHit(p, e, { dmg: p.dmg(3), kx: 0, ky: 0, stun: 40, stop: 4, name: 'Schlangenbiss' });
            } else if (lv >= 3) techHit(p, e, { dmg: p.dmg(6), kx: f * 1.5, ky: -2, stun: 30, stop: 3, name: 'Schlangenpeitsche' });
          }
        } else if (t >= 16) m.len = Math.max(0, m.len - R / 6);
        return t >= 24;
      }
      // Ziel heranziehen und dann packen
      const e = m.target;
      if (e.dead) return true;
      const dx = p.x + f * 12 - e.x;
      e.x += clamp(dx, -8, 8); e.y += clamp(p.y - e.y, -3, 3);
      e.vx = 0; e.vy = 0; e.hitstun = Math.max(e.hitstun, 20);
      m.len = Math.abs(e.x - p.x);
      if (Math.abs(dx) < 5) { p.startHold(e); return false; }
      return t > 60;
    },
    draw(ctx, p, lv, m, t) {
      if (m.len <= 2) return;
      const f = p.facing, hy = p.y - 28;
      for (let i = 0; i < m.len; i += 3) {
        const y = hy + Math.sin(i * 0.25 - t * 0.8) * 2 * (1 - i / m.len);
        ctx.fillStyle = (i / 3) % 2 ? '#3f8a4a' : '#6fbf5a';
        ctx.fillRect(Math.round(p.x + f * (6 + i)) - 1, Math.round(y) - 1, 3, 2);
      }
      const hx = p.x + f * (6 + m.len);
      vbox(ctx, hx - 2, hy - 3, 5, 4, '#c9a24a', 1);
      ctx.fillStyle = '#ff3b3b'; ctx.fillRect(Math.round(hx + f), Math.round(hy - 2), 1, 1);
    },
    pose: t => t < 4 ? 'windup' : 'jab' },

  // ---------- Asura-Arme ----------
  { id: 'asura', name: 'Asura-Arme', short: 'ASURA-ARME', myth: 'Indien · Asuras', col: '#d9473b', ki: 40,
    unlock: { stat: 'combo', n: 20, text: 'Schaffe eine Kombo mit 20 Treffern' },
    lv: ['Technik Tausend Fäuste: ein Hagel aus Geisterfäusten, endet mit einem harten Schlag. Hält dich auch in der Luft.',
         'Passiv Kampfrausch: ab 10 Kombo-Treffern machst du 15 % mehr Schaden.',
         'Meisterform: länger, und der Schlussschlag macht fast doppelt so viel Schaden.'],
    start(p, lv, m) { m.dur = lv >= 3 ? 56 : 38; },
    update(p, lv, m, t) {
      if (p.onGround) { p.vx *= 0.7; p.gravity(); } else { p.vx *= 0.8; p.vy = Math.min(p.vy * 0.5, 0.3); }
      if (t >= 4 && t < m.dur && t % 4 === 0) {
        for (const e of enemiesIn(...p.hitbox([0, -44, 30, 32]))) techHit(p, e, { dmg: p.dmg(2), kx: (p.x + p.facing * 20 - e.x) * 0.15, ky: e.onGround ? -0.4 : -1.7, stun: 22, stop: 1, name: 'Tausend Faeuste' });
      }
      if (t === m.dur) {
        G.shake = Math.max(G.shake, 4);
        for (const e of enemiesIn(...p.hitbox([0, -46, 36, 36]))) techHit(p, e, { dmg: p.dmg(lv >= 3 ? 14 : 8), kx: p.facing * 4.5, ky: -2.5, stun: 34, stop: 8, name: 'Asura-Schlag' });
      }
      return t >= m.dur + 12;
    },
    draw(ctx, p, lv, m, t) {
      if (t < 4 || t >= m.dur) return;
      for (let k = 0; k < 3; k++) {
        const x = p.x + p.facing * (10 + Math.random() * 22), y = p.y - 42 + Math.random() * 24;
        ctx.globalAlpha = 0.75;
        ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x - p.facing * 6), Math.round(y) + 1, 6, 1);
        vbox(ctx, x - 2, y, 4, 4, p.look.skin, 1);
        ctx.globalAlpha = 1;
      }
    },
    pose: (t, lv, m) => t < 4 ? 'windup' : t < m.dur ? ((t >> 1) & 1 ? 'jab' : 'cross') : 'palm' },

  // ---------- Frosthauch ----------
  { id: 'yuki', name: 'Frosthauch', short: 'FROSTHAUCH', myth: 'Japan · Yuki-onna', col: '#9fd8ff', ki: 35,
    unlock: { stat: 'kappa', n: 6, text: 'Besiege 6 Kappa' },
    lv: ['Technik Frosthauch: eisiger Atem friert Gegner ein, auch mitten in der Luft. Ein harter Treffer zerbricht das Eis (Bonusschaden).',
         'Passiv Kälte: eingefrorene Gegner nehmen 25 % mehr Schaden.',
         'Meisterform: weiterer Atem, das Eis hält fast doppelt so lange.'],
    start(p, lv, m) { m.hit = new Set(); },
    update(p, lv, m, t) {
      techPhys(p, 0.3);
      const reach = lv >= 3 ? 84 : 62;
      if (t >= 8 && t < 24) {
        for (let i = 0; i < 3; i++) {
          FX.parts.push({ x: p.x + p.facing * 8, y: p.y - 33, vx: p.facing * (2 + Math.random() * 3), vy: (Math.random() - 0.5) * 1.4,
            col: Math.random() < 0.5 ? '#dff4ff' : '#9fd8ff', s: Math.random() < 0.4 ? 2 : 1, life: reach / 4, g: 0 });
        }
        for (const e of enemiesIn(...p.hitbox([4, -50, reach, 48]))) {
          if (m.hit.has(e) || e.frozen > 0) continue;
          m.hit.add(e);
          techHit(p, e, { dmg: p.dmg(3), kx: 0, ky: 0, stun: 20, stop: 2, name: 'Frosthauch' });
          if (!e.dying) { e.frozen = lv >= 3 ? 150 : 95; e.vx = 0; e.vy = 0; }
        }
      }
      return t >= 30;
    },
    pose: t => t < 8 ? 'windup' : 'palm' },

  // ---------- Gumiho-Perle ----------
  { id: 'gumiho', name: 'Gumiho-Perle', short: 'GUMIHO-PERLE', myth: 'Korea · Neunschwänziger Fuchs', col: '#ff9ad5', ki: 40,
    unlock: { stat: 'styleS', n: 1, text: 'Erreiche die Stil-Note S' },
    lv: ['Technik Fuchsperle: eine Perle kreist 6 Sekunden um dich und trifft jeden, den sie berührt.',
         'Passiv Lebensraub: jeder 5. Kombo-Treffer heilt dich um 2 Leben.',
         'Meisterform: zwei Perlen statt einer.'],
    update(p, lv, m, t) {
      techPhys(p, 0.3);
      if (t === 8) {
        G.effects = G.effects.filter(f => !(f instanceof FoxOrb));
        G.effects.push(new FoxOrb(0));
        if (lv >= 3) G.effects.push(new FoxOrb(Math.PI));
        FX.burst(p.x, p.y - 26, ['#ffb3e6', '#ffffff'], 12, 1.8, 1, 16, 0);
      }
      return t >= 16;
    },
    pose: t => t < 8 ? 'hold' : 'palm' },

  // ---------- Dokkaebi-Keule ----------
  { id: 'dokkaebi', name: 'Dokkaebi-Keule', short: 'DOKKAEBI-KEULE', myth: 'Korea · Kobolde', col: '#c98a4a', ki: 35,
    unlock: { stat: 'oni', n: 3, text: 'Besiege 3 Oni' },
    lv: ['Technik Koboldbeben: Sprung und Sturz, der Aufprall schleudert alle in der Nähe hoch und schickt Bodenwellen los.',
         'Passiv Schwerer Fall: dein Downslam macht 50 % mehr Schaden.',
         'Meisterform: Nach dem Aufprall brechen drei Erdstacheln vor dir aus dem Boden.'],
    start(p, lv, m) {
      if (p.onGround) { p.vy = -4.2; p.onGround = false; } else p.vy = -1;
      m.impact = false; m.it = 0; m.hit = new Set();
    },
    update(p, lv, m, t) {
      if (!m.impact) {
        if (t < 10) { p.vy += 0.3; p.vx *= 0.9; }
        else {
          p.vy = 7.5; p.vx *= 0.85;
          for (const e of enemiesIn(p.x - 12, p.y - 14, 24, 24)) {
            if (m.hit.has(e)) continue;
            m.hit.add(e);
            techHit(p, e, { dmg: p.dmg(4), kx: 0, ky: 6, stun: 30, stop: 2, name: 'Keulensturz' });
          }
          if (p.onGround) {
            m.impact = true; m.it = t;
            G.shake = 7; G.hitstop = Math.max(G.hitstop, 5);
            FX.burst(p.x, p.y, ['#c9b9a6', '#8a7a6a', '#ffcf7a'], 26, 3, 2, 30);
            G.effects.push(new Shockwave(p.x, p.y, 1), new Shockwave(p.x, p.y, -1));
            for (const e of G.enemies) {
              if (e.dead || e.held) continue;
              if (Math.abs(e.x - p.x) < 44 && e.y > p.y - 50 && e.y <= p.y + 4) {
                techHit(p, e, { dmg: p.dmg(10), kx: (Math.sign(e.x - p.x) || p.facing) * 1.4, ky: -5, stun: 46, stop: 6, name: 'Koboldbeben', launch: true });
              }
            }
          }
        }
        return t > 90;
      }
      const k = t - m.it;
      if (lv >= 3 && (k === 6 || k === 12 || k === 18)) G.effects.push(new EarthSpike(p.x + p.facing * (30 + (k / 6) * 26), p.y));
      p.vx *= 0.6; p.gravity();
      return k >= (lv >= 3 ? 22 : 16);
    },
    pose: (t, lv, m) => t < 10 ? 'slamUp' : !m.impact ? 'slam' : 'land' },
];
const SKILL_BY_ID = Object.fromEntries(SKILL_TREES.map(T => [T.id, T]));

// ---------- Geschosse und Effekte der Techniken ----------
class SunDisc {
  constructor(x, y, dir, ret) { Object.assign(this, { x, y, dir, ret, t: 0, hit: new Set(), back: false, done: false }); }
  update() {
    this.t++;
    const P = G.player;
    if (!this.back) {
      this.x += this.dir * 4.5;
      if (this.t >= 34) { if (this.ret) { this.back = true; this.hit.clear(); } else this.done = true; }
    } else {
      const dx = P.x - this.x, dy = P.y - 26 - this.y, d = Math.hypot(dx, dy) || 1;
      this.x += dx / d * 5; this.y += dy / d * 5;
      if (d < 8 || this.t > 140) this.done = true;
    }
    const f = this.back ? -this.dir : this.dir;
    for (const e of G.enemies) {
      if (e.dead || e.held || this.hit.has(e)) continue;
      if (overlap(this.x - 6, this.y - 6, 12, 12, e.x - e.w / 2, e.y - e.h, e.w, e.h)) {
        this.hit.add(e);
        hitEnemy(e, { dmg: P.dmg(6), kx: f * 1.4, ky: -1.8, stun: 30, stop: 3, name: 'Sonnenscheibe', tech: true });
      }
    }
    if (this.x < -20 || this.x > LEVEL.w + 20) this.done = true;
    if (this.t % 2 === 0) FX.burst(this.x, this.y, ['#ffd36b', '#ff9d3c'], 1, 0.5, 1, 10, 0);
  }
  draw(ctx) {
    const r = this.t * 0.5, c = Math.cos(r) * 5, s = Math.sin(r) * 5;
    ctx.fillStyle = '#ff9d3c';
    for (const [a, b] of [[c, s], [-c, -s], [-s, c], [s, -c]]) ctx.fillRect(Math.round(this.x + a) - 1, Math.round(this.y + b) - 1, 2, 2);
    vbox(ctx, this.x - 3, this.y - 3, 6, 6, '#ffd36b', 1);
    ctx.fillStyle = '#fff6d0'; ctx.fillRect(Math.round(this.x) - 1, Math.round(this.y) - 1, 2, 2);
  }
}

class FoxOrb {
  constructor(ph) { Object.assign(this, { ph, t: 0, cd: new Map(), done: false, x: 0, y: 0 }); }
  update() {
    this.t++;
    const P = G.player, a = this.ph + this.t * 0.09;
    this.x = P.x + Math.cos(a) * 24; this.y = P.y - 24 + Math.sin(a) * 14;
    for (const e of G.enemies) {
      if (e.dead || e.held || (this.cd.get(e) || 0) > this.t) continue;
      if (overlap(this.x - 5, this.y - 5, 10, 10, e.x - e.w / 2, e.y - e.h, e.w, e.h)) {
        this.cd.set(e, this.t + 18);
        hitEnemy(e, { dmg: P.dmg(3), kx: (Math.sign(e.x - P.x) || 1) * 0.6, ky: e.onGround ? -0.6 : -1.6, stun: 20, stop: 1, name: 'Fuchsperle', tech: true });
      }
    }
    if (this.t % 3 === 0) FX.burst(this.x, this.y, ['#ffd0f0', '#9fe0ff'], 1, 0.3, 1, 12, 0);
    if (this.t > 360 || P.state === 'dead') this.done = true;
  }
  draw(ctx) {
    ctx.globalAlpha = this.t > 330 ? (360 - this.t) / 30 : 1;
    vbox(ctx, this.x - 3, this.y - 3, 6, 6, '#ffb3e6', 1);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(this.x) - 1, Math.round(this.y) - 2, 2, 2);
    ctx.globalAlpha = 1;
  }
}

class EarthSpike {
  constructor(x, y) { Object.assign(this, { x, y, t: 0, hit: new Set(), done: false }); FX.dust(x, y, 6); }
  update() {
    this.t++;
    if (this.t >= 2 && this.t < 10) {
      for (const e of enemiesIn(this.x - 7, this.y - 30, 14, 32)) {
        if (this.hit.has(e)) continue;
        this.hit.add(e);
        hitEnemy(e, { dmg: G.player.dmg(6), kx: 0, ky: -5.2, stun: 44, stop: 4, name: 'Erdstachel', launch: true, tech: true });
      }
    }
    if (this.t > 30) this.done = true;
  }
  draw(ctx) {
    const h = this.t < 6 ? this.t * 5 : this.t > 20 ? Math.max(0, 26 - (this.t - 20) * 3) : 26;
    if (h <= 0) return;
    vbox(ctx, this.x - 3, this.y - h, 6, h, '#8a7660', 2);
    vbox(ctx, this.x - 1, this.y - h - 3, 2, 3, '#c9b9a6', 1);
  }
}

// ---------- Fortschritt: Freischalten, Stufen, Plätze ----------
const Skills = {
  data: null, dirty: false, onChange: null,
  fresh() { return { stats: {}, xp: {}, unlocked: [], equipped: [] }; },   // alles wird im Spiel freigeschaltet
  load() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem('mythenriss.skills') || 'null'); } catch (e) { d = null; }
    this.data = Object.assign(this.fresh(), d || {});
    this.data.unlocked = this.data.unlocked.filter(id => SKILL_BY_ID[id]);
    this.data.equipped = this.data.equipped.filter(id => this.data.unlocked.includes(id)).slice(0, SKILL_SLOTS);
  },
  save() {
    if (!this.dirty) return;
    this.dirty = false;
    try { localStorage.setItem('mythenriss.skills', JSON.stringify(this.data)); } catch (e) { /* egal */ }
  },
  changed(big) { this.dirty = this.ui = true; if (big) { this.save(); if (this.onChange) this.onChange(); } },

  unlocked(id) { return this.data.unlocked.includes(id); },
  xp(id) { return this.data.xp[id] || 0; },
  level(id) {
    if (!this.unlocked(id)) return 0;
    const x = this.xp(id);
    return x >= SKILL_XP[2] ? 3 : x >= SKILL_XP[1] ? 2 : 1;
  },
  // Ist der Tree ausgerüstet UND mindestens auf Stufe lv?
  has(id, lv = 1) { return !!this.data && this.data.equipped.includes(id) && this.level(id) >= lv; },
  slot(i) { return this.data.equipped[i] || null; },
  stat(k) { return this.data.stats[k] || 0; },

  equip(id) {
    const eq = this.data.equipped;
    if (!this.unlocked(id) || eq.includes(id) || eq.length >= SKILL_SLOTS) return false;
    eq.push(id); this.changed(true); return true;
  },
  unequip(id) {
    this.data.equipped = this.data.equipped.filter(x => x !== id);
    G.effects = G.effects.filter(f => !(id === 'gumiho' && f instanceof FoxOrb));   // Attacken sind sofort weg
    this.changed(true);
  },

  // Zähler für die Freischalt-Bedingungen
  track(k, n = 1, max = false) {
    const s = this.data.stats, before = s[k] || 0;
    s[k] = max ? Math.max(before, n) : before + n;
    if (s[k] === before) return;
    this.dirty = this.ui = true;
    // Erst nach Kapitel 1 (Dorf gerettet) können weitere Trees erscheinen; Zähler laufen aber schon
    const open = (s.chapter1 || 0) >= 1;
    for (const T of SKILL_TREES) {
      const u = T.unlock;
      if ((open || u.stat === 'chapter1') && !this.unlocked(T.id) && (s[u.stat] || 0) >= u.n) {
        this.data.unlocked.push(T.id);
        G.msg = { text: 'NEUER SKILL-TREE', sub: T.short, t: 150 };
        this.changed(true);
        return;                    // höchstens einer pro Ereignis, damit jede Meldung zu sehen ist
      }
    }
  },
  // Gelernte Trees sammeln Erfahrung durch Schaden
  gainXP(n) {
    for (const id of this.data.equipped) {
      const before = this.level(id);
      this.data.xp[id] = Math.min(SKILL_XP[2], this.xp(id) + n);
      const now = this.level(id);
      this.dirty = this.ui = true;
      if (now > before) {
        const T = SKILL_BY_ID[id];
        G.msg = { text: 'STUFE ' + now, sub: T.short + (now === 2 ? ': PASSIV' : ': MEISTERFORM'), t: 130 };
        FX.burst(G.player.x, G.player.y - 24, [T.col, '#ffffff'], 24, 2.4, 2, 30, 0.05);
        this.changed(true);
      }
    }
  },
  unlockAll() {
    for (const T of SKILL_TREES) if (!this.unlocked(T.id)) this.data.unlocked.push(T.id);
    this.changed(true);
  },
  resetAll() { this.data = this.fresh(); this.dirty = this.ui = true; this.changed(true); },
};
Skills.load();
setInterval(() => Skills.save(), 4000);
addEventListener('pagehide', () => Skills.save());
