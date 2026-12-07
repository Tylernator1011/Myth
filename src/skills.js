'use strict';
// ============================================================
//  Skill-Trees
//
//  - Jeder Tree wird auf eigene Weise entdeckt (Ereignis, Geheimnis, später Quests …).
//  - Höchstens 3 Trees gleichzeitig gelernt. Für einen neuen muss man einen verlernen:
//    dessen Knoten werden zurückgesetzt, die Skillpunkte kommen zurück.
//  - Jeder Tree ist ein Baum aus Knoten (Techniken und Passive), die man mit Skillpunkten levelt.
//  - Skillpunkte: 1 pro Spieler-Level. Bis zu 5 Techniken liegen auf den Tasten 1-5.
//  - Techniken kosten Ki. Ki sammelt man durch normale Treffer.
// ============================================================

const SKILL_SLOTS = 5;                   // Techniken auf den Tasten 1-5
const TREE_SLOTS = 3;                    // so viele Trees kann man gleichzeitig gelernt haben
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
  { id: 'sonne', name: 'Sonnenrad', short: 'SONNENRAD', col: '#f2a93b', ki: 25,
    unlock: { stat: 'chapter1', n: 1, text: 'Rette das Dorf Kirihara' },
    redo: { stat: 'kills', n: 40, text: 'Besiege 40 Gegner' },     // Kapitel 1 lässt sich nicht wiederholen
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
  { id: 'raijin', name: 'Raijin-Trommel', short: 'RAIJIN-TROMMEL', col: '#e8d44d', ki: 30,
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
  { id: 'wolke', name: 'Wolkenreiter', short: 'WOLKENREITER', col: '#bcd7f5', ki: 20,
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
  { id: 'naga', name: 'Naga-Fesseln', short: 'NAGA-FESSELN', col: '#6fbf5a', ki: 25,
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
  { id: 'asura', name: 'Asura-Arme', short: 'ASURA-ARME', col: '#d9473b', ki: 40,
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
  { id: 'yuki', name: 'Frosthauch', short: 'FROSTHAUCH', col: '#9fd8ff', ki: 35,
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
  { id: 'gumiho', name: 'Gumiho-Perle', short: 'GUMIHO-PERLE', col: '#ff9ad5', ki: 40,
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
  { id: 'dokkaebi', name: 'Dokkaebi-Keule', short: 'DOKKAEBI-KEULE', col: '#c98a4a', ki: 35,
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

// ---------- Knoten der Skill-Trees ----------
//  type 'skill' = Technik (auf Taste 1-5 legbar), 'passive' = wirkt, solange der Tree ausgerüstet ist.
//  x / y = Platz im Baum (3 Spalten), req = [[Knoten, Rang], …], cost = Skillpunkte je Rang.
function classicNodes(T) {
  const nm = s => s.replace(/^(Technik|Passiv)\s+/, '').split(':')[0].trim();
  const ds = s => s.split(':').slice(1).join(':').trim();
  return [
    { id: 'tech', type: 'skill', name: nm(T.lv[0]), max: 2, cost: [1, 2], req: [], x: 1, y: 0, ki: T.ki, fn: T,
      text: [ds(T.lv[0]), 'Kostet 30 % weniger Ki.'] },
    { id: 'passive', type: 'passive', name: nm(T.lv[1]), max: 1, cost: [2], req: [['tech', 1]], x: 0, y: 1, text: [ds(T.lv[1])] },
    { id: 'quelle', type: 'passive', name: 'Ki-Quelle', max: 1, cost: [1], req: [['tech', 1]], x: 2, y: 1,
      text: ['Normale Treffer laden 25 % mehr Ki, solange dieser Tree ausgerüstet ist.'] },
    { id: 'master', type: 'passive', name: 'Meisterform', max: 1, cost: [3], req: [['tech', 2], ['passive', 1]], x: 1, y: 2, text: [ds(T.lv[2])] },
  ];
}
for (const T of SKILL_TREES) if (!T.nodes) { T.nodes = classicNodes(T); T.classic = true; }

// ---------- Tree: 72 Verwandlungen ----------
// Gefunden wird er als Geheimnis (Steinaffe im Nebelwald). Zwei Arten: kurze Angriffe (Bär, Tiger) und echte
// Verwandlungen, in denen man das Tier ein paar Sekunden selbst steuert (Falke, Mücke, Wolf, Steinaffe).
const W_HIT = (p, e, h) => techHit(p, e, Object.assign({ tech: true }, h));
const wMul = () => Skills.rank('wandel', 'meister') ? 1.5 : 1;
function wStart(p, m, dur) {
  m.hit = new Set(); m.hits = new Map();
  if (Skills.rank('wandel', 'haut')) p.inv = Math.max(p.inv, dur);
  FX.burst(p.x, p.y - 20, ['#ffffff', '#e8e0d0', '#f2c14e'], 18, 2, 2, 22, -0.02);
}
function wEnd(p, done) {
  if (!done) return false;
  FX.burst(p.x, p.y - 20, ['#ffffff', '#e8e0d0'], 12, 1.6, 2, 18, -0.02);
  if (p.hitLanded && Skills.rank('wandel', 'geist')) p.gainKi(10);
  return true;
}
// kleine Voxel-Tiere, f = Blickrichtung
function boxF(ctx, x, y, f, dx, dy, w, h, col, d = 1) { vbox(ctx, f > 0 ? x + dx : x - dx - w, y + dy, w, h, col, d); }
function drawFalcon(ctx, x, y, f, t) {
  const up = (t >> 2) % 2;
  boxF(ctx, x, y, f, -9, -3, 4, 3, '#5a3e28');                 // Schwanz
  boxF(ctx, x, y, f, -6, -5, 12, 5, '#7a5a3a');                // Körper
  boxF(ctx, x, y, f, -2, -4, 7, 3, '#e8dcc0', 0);              // Brust
  boxF(ctx, x, y, f, 5, -8, 5, 5, '#3a2a20');                  // Kopf
  boxF(ctx, x, y, f, 9, -6, 2, 2, '#f2c14e', 0);               // Schnabel
  boxF(ctx, x, y, f, 7, -7, 1, 1, '#ffffff', 0);
  if (up) boxF(ctx, x, y, f, -5, -13, 9, 8, '#6a4a30'); else boxF(ctx, x, y, f, -5, -1, 9, 6, '#6a4a30');
}
function drawBear(ctx, x, y, f, t, stand) {
  if (stand) {
    boxF(ctx, x, y, f, -8, -36, 16, 32, '#5a3a24', 2);
    boxF(ctx, x, y, f, -6, -30, 10, 18, '#7a5236', 0);
    boxF(ctx, x, y, f, 2, -46, 11, 11, '#5a3a24', 2);
    boxF(ctx, x, y, f, 2, -48, 3, 3, '#5a3a24'); boxF(ctx, x, y, f, 9, -48, 3, 3, '#5a3a24');
    boxF(ctx, x, y, f, 10, -41, 5, 4, '#c8a070', 0);
    boxF(ctx, x, y, f, 6, -50, 6, 12, '#5a3a24');            // erhobene Pranke
    boxF(ctx, x, y, f, -7, -4, 6, 4, '#4a2e1c'); boxF(ctx, x, y, f, 2, -4, 6, 4, '#4a2e1c');
  } else {
    boxF(ctx, x, y, f, -14, -20, 26, 16, '#5a3a24', 2);
    boxF(ctx, x, y, f, 8, -26, 12, 11, '#5a3a24', 2);
    boxF(ctx, x, y, f, 8, -28, 3, 3, '#5a3a24'); boxF(ctx, x, y, f, 15, -28, 3, 3, '#5a3a24');
    boxF(ctx, x, y, f, 17, -21, 5, 4, '#c8a070', 0);
    boxF(ctx, x, y, f, 14, -24, 1, 1, '#000000', 0);
    for (const dx of [-12, -4, 4, 10]) boxF(ctx, x, y, f, dx, -5, 5, 5, '#4a2e1c');
  }
}
function drawTiger(ctx, x, y, f, t) {
  const run = (t >> 2) % 2;
  boxF(ctx, x, y, f, -14, -14, 24, 9, '#e08a2a', 2);
  for (const dx of [-10, -5, 0, 5]) boxF(ctx, x, y, f, dx, -14, 1, 6, '#2a1a10', 0);
  boxF(ctx, x, y, f, -12, -7, 20, 2, '#f8e8d0', 0);
  boxF(ctx, x, y, f, 9, -18, 9, 9, '#e08a2a', 2);
  boxF(ctx, x, y, f, 15, -14, 4, 4, '#f8e8d0', 0);
  boxF(ctx, x, y, f, 13, -16, 1, 1, '#000000', 0);
  boxF(ctx, x, y, f, 9, -20, 2, 2, '#e08a2a'); boxF(ctx, x, y, f, 15, -20, 2, 2, '#e08a2a');
  boxF(ctx, x, y, f, -18, -16, 5, 2, '#e08a2a');               // Schwanz
  for (const [dx, o] of [[-12, run], [-6, 1 - run], [3, run], [8, 1 - run]]) boxF(ctx, x, y, f, dx, -5 + o, 3, 5 - o, '#c87020');
}
const WANDEL_FN = {
  baer: { ki: 35, hide: true,
    start(p, lv, m) { wStart(p, m, 34); },
    update(p, lv, m, t) {
      if (p.onGround) { p.vx *= 0.7; p.gravity(); } else { p.vx *= 0.9; p.gravity(1.6); }
      if (t === 16) {
        const R = lv >= 2 ? 72 : 56;
        G.shake = Math.max(G.shake, 8); G.hitstop = Math.max(G.hitstop, 5);
        FX.burst(p.x + p.facing * 16, p.y, ['#c9b9a6', '#8a7a6a', '#ffcf7a'], 26, 3, 2, 30);
        G.effects.push(new Shockwave(p.x, p.y, 1), new Shockwave(p.x, p.y, -1));
        for (const e of G.enemies) {
          if (e.dead || e.held) continue;
          const dx = (e.x - p.x) * p.facing;
          if (dx > -24 && dx < R && Math.abs(e.y - p.y) < 50) {
            W_HIT(p, e, { dmg: p.dmg((lv >= 2 ? 18 : 14) * wMul()), kx: p.facing * 1.6, ky: -4.8, stun: 50, stop: 7, name: 'Baerenpranke', launch: true });
          }
        }
      }
      return wEnd(p, t >= 32);
    },
    draw(ctx, p, lv, m, t) { drawBear(ctx, p.x, p.y, p.facing, t, t < 16); },
    pose: () => 'idle' },
  tiger: { ki: 30, hide: true,
    start(p, lv, m) { wStart(p, m, 30); },
    update(p, lv, m, t) {
      if (t < 6) { p.vx *= 0.6; p.gravity(); return false; }
      if (t === 6) { p.vx = p.facing * 6.5; if (p.onGround) { p.vy = -3.4; p.onGround = false; } }
      if (t < 24) {
        p.vx = p.facing * 6; p.gravity(0.8);
        if (t % 5 === 0) {
          const max = lv >= 2 ? 4 : 3;
          for (const e of enemiesIn(p.x - 16, p.y - 30, 32, 34)) {
            const n = m.hits.get(e) || 0; if (n >= max) continue;
            m.hits.set(e, n + 1);
            W_HIT(p, e, { dmg: p.dmg(4 * wMul()), kx: p.facing * 0.6, ky: e.onGround ? -0.6 : -1.6, stun: 24, stop: 2, name: 'Tigerklaue' });
          }
          FX.burst(p.x + p.facing * 14, p.y - 16, ['#ffffff', '#ffcf7a'], 3, 1.2, 1, 10, 0);
        }
        return false;
      }
      p.vx *= 0.7; p.gravity();
      return wEnd(p, t >= 30);
    },
    draw(ctx, p, lv, m, t) { drawTiger(ctx, p.x, p.y, p.facing, t); },
    pose: () => 'run' },
};
// ---------- Echte Verwandlungen: ein paar Sekunden lang selbst steuern ----------
//  form: true  → der Spieler wechselt in den Zustand 'form' (siehe Player.startForm). update(p, lv, m, t, dir)
//  steuert das Tier selbst; gibt es true zurück, endet die Verwandlung früher. Dieselbe Taste nochmal = zurückverwandeln.
const wDur = () => Skills.rank('wandel', 'meister') ? 1.5 : 1, wHaut = () => Skills.rank('wandel', 'haut') ? 0.5 : 1;
function fFly(p, dir, sp, acc) {
  p.vx += (dir * sp - p.vx) * acc; if (dir) p.facing = dir;
  const up = Input.held('up') || Input.held('jump'), dn = Input.held('down');
  p.vy += ((up ? -sp * 0.75 : dn ? sp * 0.8 : 0.25) - p.vy) * 0.2;
}
function stoneBurst(p, lv) {
  const R = lv >= 2 ? 70 : 56;
  G.shake = Math.max(G.shake, 7); G.hitstop = Math.max(G.hitstop, 4);
  FX.burst(p.x, p.y - 14, ['#c9c4b8', '#8a8a90', '#f2c14e'], 24, 3, 2, 26);
  G.effects.push(new Shockwave(p.x, p.y, 1), new Shockwave(p.x, p.y, -1));
  for (const e of G.enemies) {
    if (e.dead || e.held || Math.abs(e.x - p.x) > R || Math.abs(e.y - p.y) > 44) continue;
    W_HIT(p, e, { dmg: p.dmg((lv >= 2 ? 14 : 10) * wMul()), kx: (Math.sign(e.x - p.x) || p.facing) * 3, ky: -4, stun: 46, stop: 5, name: 'Steinbruch', launch: true });
  }
}
function drawWolf(ctx, x, y, f, t, bite) {
  const run = (t >> 2) % 2;
  boxF(ctx, x, y, f, -17, -14, 6, 3, '#5a5a66');                // Schwanz
  boxF(ctx, x, y, f, -12, -13, 20, 8, '#6a6a78', 2);
  boxF(ctx, x, y, f, -10, -7, 16, 2, '#b8b8c4', 0);
  boxF(ctx, x, y, f, 6, -17, 8, 8, '#6a6a78', 2);
  boxF(ctx, x, y, f, 7, -20, 2, 3, '#5a5a66'); boxF(ctx, x, y, f, 11, -20, 2, 3, '#5a5a66');
  boxF(ctx, x, y, f, 12, -14, 5, 3, '#8a8a96', 0);
  if (bite) { boxF(ctx, x, y, f, 12, -10, 5, 2, '#5a5a66', 0); boxF(ctx, x, y, f, 13, -11, 3, 1, '#ffffff', 0); }
  boxF(ctx, x, y, f, 10, -15, 1, 1, '#ffd36b', 0);
  for (const [dx, o] of [[-11, run], [-6, 1 - run], [2, run], [6, 1 - run]]) boxF(ctx, x, y, f, dx, -5 + o, 3, 5 - o, '#4a4a56');
}
function drawMosquito(ctx, x, y, f, t) {
  ctx.fillStyle = 'rgba(242,193,78,0.22)'; ctx.fillRect(Math.round(x) - 5, Math.round(y) - 9, 10, 10);   // damit man sie findet
  boxF(ctx, x, y, f, -2, -4, 4, 2, '#3a3040', 0);
  boxF(ctx, x, y, f, 2, -4, 3, 1, '#2a2030', 0);
  boxF(ctx, x, y, f, -1, -2, 1, 2, '#2a2030', 0); boxF(ctx, x, y, f, 1, -2, 1, 2, '#2a2030', 0);
  if (t % 2) boxF(ctx, x, y, f, -2, -7, 3, 3, '#d8e8f8', 0); else boxF(ctx, x, y, f, -3, -6, 4, 2, '#d8e8f8', 0);
}
function drawStoneMonkey(ctx, x, y, f, t, glow) {
  boxF(ctx, x, y, f, -8, -4, 16, 4, '#5a5a60', 1);
  boxF(ctx, x, y, f, -6, -18, 12, 14, '#8a8a90', 2);
  boxF(ctx, x, y, f, -6, -14, 12, 3, '#7a7a80', 1);              // verschränkte Arme
  boxF(ctx, x, y, f, -4, -26, 9, 8, '#9a9aa0', 2);
  boxF(ctx, x, y, f, 1, -24, 4, 4, '#b8b4a8', 0);
  boxF(ctx, x, y, f, -5, -27, 11, 2, '#c9a24a', 0);              // Stirnreif
  ctx.fillStyle = '#5a5a60'; ctx.fillRect(Math.round(x) - 2, Math.round(y) - 12, 1, 5); ctx.fillRect(Math.round(x) + 2, Math.round(y) - 21, 1, 3);
  if (glow) { ctx.globalAlpha = 0.5; boxF(ctx, x, y, f, -6, -18, 12, 14, '#ffe29a', 0); ctx.globalAlpha = 1; }
}
Object.assign(WANDEL_FN, {
  falke: { ki: 25, hide: true, form: true, wandel: true, durMul: wDur, armor: wHaut, size: [10, 12], dur: lv => lv >= 2 ? 480 : 300,
    start(p, lv, m) { wStart(p, m, 0); p.vy = -2; p.onGround = false; m.cd = 0; m.dive = 0; },
    update(p, lv, m, t, dir) {
      if (m.cd > 0) m.cd--;
      if (m.dive > 0) {                                           // Sturzflug schräg nach unten
        m.dive--; p.vx = p.facing * 6.5; p.vy = 2.6;
        for (const e of enemiesIn(p.x - 12, p.y - 20, 24, 24)) {
          if (m.hit.has(e)) continue;
          m.hit.add(e);
          W_HIT(p, e, { dmg: p.dmg((lv >= 2 ? 7 : 5) * wMul()), kx: p.facing * 2, ky: -2.6, stun: 32, stop: 3, name: 'Falkenstoss' });
        }
        if (t % 2 === 0) FX.burst(p.x - p.facing * 8, p.y - 6, ['#ffffff', '#c8b8a0'], 1, 0.4, 1, 12, 0);
        return;
      }
      fFly(p, dir, 3.4, 0.2);
      if ((Input.take('light') || Input.take('heavy')) && m.cd <= 0) { m.dive = 14; m.cd = 26; m.hit = new Set(); }
    },
    draw(ctx, p, lv, m, t) { drawFalcon(ctx, p.x, p.y - 2, p.facing, m.dive > 0 ? 0 : t); },
    pose: () => 'jump' },
  muecke: { ki: 20, hide: true, form: true, wandel: true, durMul: wDur, noHurt: true, size: [4, 4], dur: lv => lv >= 2 ? 420 : 240,
    start(p, lv, m) { wStart(p, m, 0); p.vy = -1; p.onGround = false; },
    update(p, lv, m, t, dir) {
      fFly(p, dir, 2.4, 0.25); p.vy += Math.sin(t * 0.6) * 0.15;
      Input.take('light'); Input.take('heavy');
    },
    draw(ctx, p, lv, m, t) { drawMosquito(ctx, p.x, p.y, p.facing, t); },
    pose: () => 'idle' },
  wolf: { ki: 30, hide: true, form: true, wandel: true, durMul: wDur, armor: wHaut, size: [16, 16], dur: lv => lv >= 2 ? 540 : 360,
    start(p, lv, m) { wStart(p, m, 0); Object.assign(m, { atk: 0, combo: 0, comboT: 0, cd: 0, lunge: 0 }); },
    update(p, lv, m, t, dir) {
      if (m.cd > 0) m.cd--;
      if (m.comboT > 0 && --m.comboT === 0) m.combo = 0;
      if (m.lunge > 0) {                                          // Sprungbiss
        m.lunge--; p.vx = p.facing * 7; p.gravity(0.6);
        for (const e of enemiesIn(p.x - 14, p.y - 20, 28, 22)) {
          if (m.hit.has(e)) continue;
          m.hit.add(e);
          W_HIT(p, e, { dmg: p.dmg((lv >= 2 ? 9 : 7) * wMul()), kx: p.facing * 3, ky: -3, stun: 40, stop: 4, name: 'Sprungbiss', launch: true });
        }
        return;
      }
      if (m.atk > 0) {                                            // Biss
        m.atk--; p.vx *= 0.7; p.gravity();
        if (m.atk === 6) {
          for (const e of enemiesIn(p.x + (p.facing > 0 ? 2 : -24), p.y - 20, 22, 20))
            W_HIT(p, e, { dmg: p.dmg((lv >= 2 ? 5 : 4) * wMul()), kx: p.facing * 1.2, ky: -1.2, stun: 22, stop: 3, name: 'Wolfsbiss' });
          FX.burst(p.x + p.facing * 16, p.y - 12, ['#ffffff', '#d8d8e0'], 3, 1, 1, 8, 0);
        }
        return;
      }
      p.vx += (dir * p.stats.run * 1.6 - p.vx) * (p.onGround ? 0.4 : 0.2); if (dir) p.facing = dir;
      if (p.onGround && Input.take('jump')) { p.vy = p.stats.jump * 1.1; p.onGround = false; FX.dust(p.x, p.y, 3); }
      p.gravity(Input.held('jump') && p.vy < 0 ? 0.8 : 1.15);
      if (m.cd <= 0 && Input.take('light')) { m.atk = 10; m.comboT = 40; if (++m.combo >= 3) { m.combo = 0; m.cd = 22; } }
      else if (m.cd <= 0 && Input.take('heavy')) { m.lunge = 14; m.cd = 40; m.hit = new Set(); if (p.onGround) { p.vy = -2.5; p.onGround = false; } }
    },
    draw(ctx, p, lv, m, t) { drawWolf(ctx, p.x, p.y, p.facing, Math.abs(p.vx) > 0.5 ? t : 0, m.atk > 3 || m.lunge > 0); },
    pose: () => 'run' },
  stein: { ki: 30, hide: true, form: true, wandel: true, durMul: wDur, noHurt: true, size: [12, 26], dur: lv => lv >= 2 ? 210 : 150,
    start(p, lv, m) { wStart(p, m, 0); p.vx *= 0.3; m.fall = 0; },
    update(p, lv, m, t) {
      p.vx *= 0.6; p.gravity(2);                                   // schwer: fällt wie ein Stein
      if (p.onGround && m.fall > 4) {                              // Aufprall aus der Luft
        G.shake = Math.max(G.shake, 5); FX.dust(p.x, p.y, 8);
        for (const e of enemiesIn(p.x - 26, p.y - 24, 52, 26))
          W_HIT(p, e, { dmg: p.dmg(6 * wMul()), kx: (Math.sign(e.x - p.x) || 1) * 2, ky: -3, stun: 30, stop: 3, name: 'Steinfall' });
      }
      m.fall = p.onGround ? 0 : p.vy;
      for (const e of enemiesIn(p.x - 10, p.y - 26, 20, 26)) e.x += (Math.sign(e.x - p.x) || 1) * 2;   // Gegner prallen ab
      if (t > 20 && (Input.take('light') || Input.take('heavy'))) return true;   // früher aufbrechen
    },
    end(p, lv) { stoneBurst(p, lv); },
    draw(ctx, p, lv, m, t) { drawStoneMonkey(ctx, p.x, p.y, p.facing, t, p.form && p.form.dur - t < 30 && (t >> 2) % 2); },
    pose: () => 'idle' },
});
SKILL_TREES.push({ id: 'wandel', name: '72 Verwandlungen', short: '72 VERWANDLUNGEN', col: '#e8b43a', ki: 25,
  unlock: { relic: true, text: 'Ein Geheimnis im Nebel' },
  nodes: [
    { id: 'falke', type: 'skill', name: 'Falke', max: 2, cost: [1, 2], req: [], x: 1, y: 0, ki: 25, fn: WANDEL_FN.falke, form: true,
      text: ['Verwandlung (5 s): Du fliegst frei herum, auch über Abgründe. Angriff: Sturzflug schräg nach unten.', 'Hält 8 s, der Sturzflug trifft härter.'] },
    { id: 'baer', type: 'skill', name: 'Bär', max: 2, cost: [2, 2], req: [['falke', 1]], x: 0, y: 1, ki: 35, fn: WANDEL_FN.baer,
      text: ['Angriff: Du wirst kurz zum Bären, richtest dich auf und schlägst mit voller Wucht zu. Schleudert Gegner hoch, Bodenwellen in beide Richtungen.', 'Mehr Schaden und größere Reichweite.'] },
    { id: 'muecke', type: 'skill', name: 'Mücke', max: 2, cost: [2, 2], req: [['falke', 1]], x: 2, y: 1, ki: 20, fn: WANDEL_FN.muecke, form: true,
      text: ['Verwandlung (4 s): winzig klein, nicht zu treffen. Du schwirrst durch enge Lücken, kannst aber nicht angreifen.', 'Hält 7 s.'] },
    { id: 'tiger', type: 'skill', name: 'Tiger', max: 2, cost: [2, 2], req: [['baer', 1]], x: 0, y: 2, ki: 30, fn: WANDEL_FN.tiger,
      text: ['Angriff: Du wirst kurz zum Tiger und springst mit einem Krallenwirbel nach vorn (3 Treffer pro Gegner).', '4 Treffer pro Gegner.'] },
    { id: 'haut', type: 'passive', name: 'Wandelhaut', max: 1, cost: [2], req: [['falke', 1]], x: 1, y: 2,
      text: ['Bär und Tiger sind unverwundbar. In Falke und Wolf nimmst du nur halben Schaden.'] },
    { id: 'wolf', type: 'skill', name: 'Wolf', max: 2, cost: [2, 3], req: [['muecke', 1]], x: 2, y: 2, ki: 30, fn: WANDEL_FN.wolf, form: true,
      text: ['Verwandlung (6 s): schneller Wolf. Leichter Angriff: Bisse (Dreierkette), schwerer Angriff: Sprungbiss.', 'Hält 9 s, Bisse treffen härter.'] },
    { id: 'stein', type: 'skill', name: 'Steinaffe', max: 2, cost: [3, 2], req: [['tiger', 1]], x: 0, y: 3, ki: 30, fn: WANDEL_FN.stein, form: true,
      text: ['Verwandlung (2,5 s): du erstarrst zu Stein. Unverwundbar, Gegner prallen ab, in der Luft fällst du wie ein Stein. Am Ende (oder per Angriff früher) zerspringt die Statue und schleudert alles weg.', 'Hält länger, größerer und stärkerer Bruch.'] },
    { id: 'geist', type: 'passive', name: 'Affengeist', max: 1, cost: [2], req: [['wolf', 1]], x: 2, y: 3,
      text: ['Trifft eine Verwandlung, bekommst du danach 10 Ki zurück.'] },
    { id: 'meister', type: 'passive', name: 'Meister der Wandlung', max: 1, cost: [4], req: [['stein', 1], ['geist', 1]], x: 1, y: 4,
      text: ['Alle Verwandlungen machen 50 % mehr Schaden und halten 50 % länger.'] },
  ] });
SKILL_BY_ID.wandel = SKILL_TREES[SKILL_TREES.length - 1];
// ---------- Tree: Fengxi (Belohnung für den Boss im Maulbeerhain) ----------
const F_HIT = (p, e, h) => {
  if (Skills.rank('fengxi', 'raserei') && p.state === 'form') h = Object.assign({}, h, { dmg: Math.round(h.dmg * 1.5) });
  techHit(p, e, h);
  // Raserei: jeder Treffer in der Gestalt verlängert sie (höchstens 4 s)
  if (p.form && Skills.rank('fengxi', 'raserei') && p.form.ext < 240) { p.form.dur += 30; p.form.ext += 30; }
};
function fengGhost(ctx, p, t, o) {               // durchscheinender Keiler über dem Helden
  ctx.globalAlpha = 0.32; drawFengxi(ctx, p.x - p.facing * 8, p.y, p.facing, Object.assign({ t }, o)); ctx.globalAlpha = 1;
}
const FENG_FN = {
  ansturm: { ki: 25,
    start(p, lv, m) { m.hit = new Set(); },
    update(p, lv, m, t) {
      if (t < 6) { p.vx *= 0.6; p.gravity(); return false; }
      if (t < 26) {
        p.vx = p.facing * (lv >= 2 ? 7 : 6); p.gravity();
        if (t % 3 === 0) FX.dust(p.x - p.facing * 10, p.y, 2);
        for (const e of enemiesIn(p.x + (p.facing > 0 ? -6 : -20), p.y - 36, 26, 36)) {
          if (m.hit.has(e)) continue;
          m.hit.add(e);
          F_HIT(p, e, { dmg: p.dmg(lv >= 2 ? 9 : 7), kx: p.facing * 3.2, ky: -4.2, stun: 44, stop: 5, name: 'Keilerstoss', launch: true });
        }
        return false;
      }
      p.vx *= 0.7; p.gravity();
      return t >= 34;
    },
    draw(ctx, p, lv, m, t) { if (t >= 6 && t < 26) fengGhost(ctx, p, t, { low: true }); },
    pose: t => t < 6 ? 'windup' : t < 26 ? 'dash' : 'land' },
  schlund: { ki: 30,
    start(p, lv, m) { m.hit = new Set(); },
    update(p, lv, m, t) {
      techPhys(p);
      if (t < 40) {                                              // ansaugen (Bosse sind zu schwer)
        for (const e of G.enemies) {
          if (e.dead || e.held || e.boss) continue;
          const d = (e.x - p.x) * p.facing;
          if (d > 8 && d < 150 && Math.abs(e.y - p.y) < 50) e.x -= p.facing * 1.6;
        }
        if (t % 3 === 0) FX.burst(p.x + p.facing * (60 + Math.random() * 60), p.y - 10 - Math.random() * 30, ['#c8f0e0', '#ffffff'], 1, 0.6, 1, 12, 0);
        return false;
      }
      if (t === 40) {
        G.shake = Math.max(G.shake, 5);
        let n = 0;
        for (const e of enemiesIn(p.x + (p.facing > 0 ? 0 : -44), p.y - 40, 44, 40)) {
          F_HIT(p, e, { dmg: p.dmg(lv >= 2 ? 12 : 9), kx: p.facing * 2, ky: -2.6, stun: 40, stop: 6, name: 'Gieriger Schlund' }); n++;
        }
        if (n) { const heal = n * (lv >= 2 ? 6 : 4); p.hp = Math.min(p.maxHp, p.hp + heal); FX.num(p.x, p.y - 52, '+' + heal, '#7dff9a'); }
      }
      return t >= 52;
    },
    draw(ctx, p, lv, m, t) { fengGhost(ctx, p, t, { open: t < 44 }); },
    pose: t => t < 40 ? 'guard' : 'palm' },
  stampfer: { ki: 30,
    start(p, lv, m) { if (p.onGround) { p.vy = -3.6; p.onGround = false; } },
    update(p, lv, m, t) {
      if (!m.done) {
        p.vx *= 0.8; p.gravity(t > 8 ? 2.2 : 1);
        if (t > 8 && p.onGround) {
          m.done = t; G.shake = 8; G.hitstop = Math.max(G.hitstop, 4);
          FX.burst(p.x, p.y, ['#8fd0b0', '#2f6a52', '#c9b9a6'], 22, 3, 2, 26);
          G.effects.push(new Shockwave(p.x, p.y, 1), new Shockwave(p.x, p.y, -1));
          if (lv >= 2) G.effects.push(new Shockwave(p.x + 20, p.y, 1), new Shockwave(p.x - 20, p.y, -1));
          for (const e of enemiesIn(p.x - 34, p.y - 30, 68, 32))
            F_HIT(p, e, { dmg: p.dmg(lv >= 2 ? 10 : 7), kx: (Math.sign(e.x - p.x) || 1) * 2, ky: -4.6, stun: 44, stop: 4, name: 'Erdstampfer', launch: true });
        }
        return t > 90;
      }
      p.vx *= 0.7; p.gravity();
      return t >= m.done + 14;
    },
    draw(ctx, p, lv, m, t) { if (!m.done || t < m.done + 8) fengGhost(ctx, p, t, { rear: !m.done }); },
    pose: (t, lv, m) => m.done ? 'slam' : 'slamUp' },
  gestalt: { ki: 50, hide: true, form: true, heavy: true, size: [40, 40], dur: lv => lv >= 2 ? 540 : 360, armor: () => 0.5,
    start(p, lv, m) {
      Object.assign(m, { tusk: 0, charge: 0, cd: 0, air: !p.onGround, hit: new Set() });
      G.shake = Math.max(G.shake, 6);
      FX.burst(p.x, p.y - 24, ['#8fd0b0', '#2f6a52', '#ff7a2a', '#ffffff'], 30, 2.6, 2, 26, -0.02);
    },
    update(p, lv, m, t, dir) {
      if (m.cd > 0) m.cd--;
      const mul = lv >= 2 ? 1.25 : 1;
      if (m.charge > 0) {                                        // Ansturm
        m.charge--; p.vx = p.facing * 6.5; p.gravity();
        if (t % 3 === 0) FX.dust(p.x - p.facing * 20, p.y, 3);
        for (const e of enemiesIn(p.x + (p.facing > 0 ? 0 : -36), p.y - 40, 36, 40)) {
          if (m.hit.has(e)) continue;
          m.hit.add(e);
          F_HIT(p, e, { dmg: p.dmg(12 * mul), kx: p.facing * 4, ky: -4.4, stun: 50, stop: 6, name: 'Fengxi-Ansturm', launch: true });
        }
        if (p.wall === p.facing) { m.charge = 0; G.shake = 6; p.vx = -p.facing * 1.5; FX.burst(p.x + p.facing * 22, p.y - 20, ['#ffffff', '#c9b9a6'], 12, 2, 2, 16); }
        return;
      }
      if (m.tusk > 0) {                                          // Hauerhieb
        m.tusk--; p.vx *= 0.8; p.gravity();
        if (m.tusk === 8) {
          G.shake = Math.max(G.shake, 3);
          for (const e of enemiesIn(p.x + (p.facing > 0 ? 4 : -54), p.y - 48, 50, 48))
            F_HIT(p, e, { dmg: p.dmg(10 * mul), kx: p.facing * 2.4, ky: -6, stun: 46, stop: 5, name: 'Hauerhieb', launch: true });
        }
        return;
      }
      p.vx += (dir * p.stats.run * 1.1 - p.vx) * (p.onGround ? 0.3 : 0.15); if (dir) p.facing = dir;
      if (p.onGround && Input.take('jump')) { p.vy = -6; p.onGround = false; m.air = true; }
      p.gravity(1.1);
      if (m.air && p.onGround) {                                 // Landung: Bodenwellen
        m.air = false; G.shake = Math.max(G.shake, 6); FX.dust(p.x, p.y, 10);
        G.effects.push(new Shockwave(p.x, p.y, 1), new Shockwave(p.x, p.y, -1));
      }
      if (!p.onGround) m.air = true;
      if (m.cd <= 0 && Input.take('light')) { m.tusk = 14; m.cd = 18; }
      else if (m.cd <= 0 && Input.take('heavy')) { m.charge = 30; m.cd = 50; m.hit = new Set(); }
    },
    draw(ctx, p, lv, m, t) {
      drawFengxi(ctx, p.x, p.y, p.facing, { t: Math.abs(p.vx) > 0.4 || m.charge ? t : 0, low: m.charge > 0, open: m.tusk > 4, rage: !!Skills.rank('fengxi', 'raserei') });
    },
    pose: () => 'idle' },
};
SKILL_TREES.push({ id: 'fengxi', name: 'Fengxi', short: 'FENGXI', col: '#4fbf8f', ki: 25,
  unlock: { boss: 'fengxi', text: 'Besiege Fengxi im Maulbeerhain' },
  nodes: [
    { id: 'ansturm', type: 'skill', name: 'Keilerstoß', max: 2, cost: [1, 2], req: [], x: 1, y: 0, ki: 25, fn: FENG_FN.ansturm,
      text: ['Angriff: Du stürmst wie ein Keiler nach vorn und schleuderst alles auf dem Weg hoch.', 'Schneller und mehr Schaden.'] },
    { id: 'schlund', type: 'skill', name: 'Gieriger Schlund', max: 2, cost: [2, 2], req: [['ansturm', 1]], x: 0, y: 1, ki: 30, fn: FENG_FN.schlund,
      text: ['Angriff: Saugt Gegner vor dir heran und beißt zu. Jeder Gebissene heilt dich um 4.', 'Mehr Schaden, heilt 6 pro Gegner.'] },
    { id: 'schwarte', type: 'passive', name: 'Dicke Schwarte', max: 1, cost: [2], req: [['ansturm', 1]], x: 2, y: 1,
      text: ['Du nimmst 15 % weniger Schaden.'] },
    { id: 'stampfer', type: 'skill', name: 'Erdstampfer', max: 2, cost: [2, 2], req: [['schlund', 1]], x: 0, y: 2, ki: 30, fn: FENG_FN.stampfer,
      text: ['Angriff: Du springst hoch und stampfst auf. Bodenwellen in beide Richtungen, Gegner in der Nähe fliegen hoch.', 'Doppelte Bodenwellen, mehr Schaden.'] },
    { id: 'gier', type: 'passive', name: 'Gier', max: 1, cost: [2], req: [['schwarte', 1]], x: 2, y: 2,
      text: ['Jeder besiegte Gegner heilt dich um 3.'] },
    { id: 'gestalt', type: 'skill', name: 'Fengxi-Gestalt', max: 2, cost: [4, 3], req: [['stampfer', 1], ['gier', 1]], x: 1, y: 3, ki: 50, fn: FENG_FN.gestalt, form: true,
      text: ['Verwandlung (6 s): Du wirst selbst zum Riesenkeiler. Halber Schaden, kein Rückstoß. Leichter Angriff: Hauerhieb, schwerer Angriff: Ansturm, Sprung: Landung mit Bodenwellen.', 'Hält 9 s, 25 % mehr Schaden.'] },
    { id: 'raserei', type: 'passive', name: 'Raserei', max: 1, cost: [3], req: [['gestalt', 1]], x: 1, y: 4,
      text: ['In der Fengxi-Gestalt: dunkler Rauch, 50 % mehr Schaden, und jeder Treffer verlängert die Gestalt (bis zu 4 s).'] },
  ] });
SKILL_BY_ID.fengxi = SKILL_TREES[SKILL_TREES.length - 1];
for (const T of SKILL_TREES) for (const n of T.nodes) { n.tree = T.id; n.key = T.id + ':' + n.id; }
const NODE_BY_KEY = Object.fromEntries(SKILL_TREES.flatMap(T => T.nodes.map(n => [n.key, n])));

// ---------- Spieler-Level ----------
// Jedes Level gibt einen Skillpunkt. Die nötige Erfahrung steigt stark an: Level 30 bis 50 ist richtig harte Arbeit,
// danach geht es weiter bis 99 (für die ganz Ausdauernden).
const LEVEL_MAX = 99;
// Gesamt: Level 10 ≈ 1.300 EP, 30 ≈ 15.000, 50 ≈ 50.000 (einige Stunden), 99 ≈ 257.000
const xpNeed = L => Math.round(10 * Math.pow(L, 1.4) + 40);
const ENEMY_XP = { affe: 12, affenkrieger: 22, gaki: 8, kappa: 10, onibi: 10, raiju: 12, tianbing: 18, oni: 20, gozu: 28, mezu: 28, boss: 300, fengxi: 600 };
const XP_ROOM = 40, XP_CHEST = 30;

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

// ---------- Fortschritt: Level, Skillpunkte, Trees, Knoten, Tasten 1-5 ----------
//  unlocked = entdeckte Trees · trees = gelernte Trees (höchstens 3)
//  Einen Tree verlernen setzt alle seine Knoten zurück, gibt die Punkte zurück, und er muss neu erspielt werden.
const Skills = {
  data: null, dirty: false, onChange: null, lvlT: 0,
  fresh() { return { v: 2, stats: {}, unlocked: [], trees: [], nodes: {}, slots: [null, null, null, null, null], level: 1, xp: 0, bonus: 0, redo: {} }; },
  load() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem('mythenriss.skills') || 'null'); } catch (e) { d = null; }
    this.data = d && d.v === 2 ? Object.assign(this.fresh(), d) : this.migrate(d);
    const D = this.data;
    D.unlocked = D.unlocked.filter(id => SKILL_BY_ID[id]);
    D.trees = D.trees.filter(id => D.unlocked.includes(id)).slice(0, TREE_SLOTS);
    // Es gibt nur gelernte Trees: Entdecktes, aber nicht Gelerntes verfällt und muss neu erspielt werden
    for (const id of D.unlocked) if (!D.trees.includes(id)) this.resetReq(id);
    D.unlocked = D.unlocked.filter(id => D.trees.includes(id));
    D.slots = Array.from({ length: SKILL_SLOTS }, (_, i) => D.slots[i] && NODE_BY_KEY[D.slots[i]] ? D.slots[i] : null);
  },
  // alter Spielstand (Trees mit Stufen durch Kämpfen): Gelerntes bleibt, Kills geben Erfahrung
  migrate(old) {
    const D = this.fresh();
    if (!old) return D;
    D.stats = old.stats || {};
    D.unlocked = (old.unlocked || []).filter(id => SKILL_BY_ID[id]);
    D.trees = (old.equipped || []).filter(id => D.unlocked.includes(id)).slice(0, TREE_SLOTS);
    for (const id of D.trees) {
      const x = (old.xp || {})[id] || 0, n = D.nodes[id] = { tech: 1 };
      if (x >= 150) n.passive = 1;
      if (x >= 400) { n.tech = 2; n.master = 1; }
    }
    D.trees.forEach((id, i) => { D.slots[i] = id + ':tech'; });
    this.data = D;
    D.bonus = this.spent();                          // schon Gelerntes kostet nichts
    let xp = (D.stats.kills || 0) * 12;
    while (D.level < LEVEL_MAX && xp >= xpNeed(D.level)) { xp -= xpNeed(D.level); D.level++; }
    D.xp = xp;
    return D;
  },
  save() {
    if (!this.dirty) return;
    this.dirty = false;
    try { localStorage.setItem('mythenriss.skills', JSON.stringify(this.data)); } catch (e) { /* egal */ }
  },
  changed(big) { this.dirty = this.ui = true; if (big) { this.save(); if (this.onChange) this.onChange(); } },

  // ----- Abfragen -----
  unlocked(id) { return this.data.unlocked.includes(id); },
  learnedTree(id) { return this.data.trees.includes(id); },
  rank(tree, node) { return this.learnedTree(tree) ? ((this.data.nodes[tree] || {})[node] || 0) : 0; },
  // Alte Abfrage der klassischen Trees: 1 = Technik, 2 = Passiv, 3 = Meisterform
  has(id, lv = 1) { return !!this.data && this.rank(id, ['tech', 'passive', 'master'][lv - 1]) > 0; },
  stat(k) { return this.data.stats[k] || 0; },
  spent() {
    let s = 0;
    for (const t in this.data.nodes) for (const n in this.data.nodes[t]) {
      const N = NODE_BY_KEY[t + ':' + n]; if (!N) continue;
      for (let r = 0; r < this.data.nodes[t][n]; r++) s += N.cost[r] || 0;
    }
    return s;
  },
  points() { return this.data.level + this.data.bonus - this.spent(); },
  treeSpent(id) {
    let s = 0; const ns = this.data.nodes[id] || {};
    for (const n in ns) { const N = NODE_BY_KEY[id + ':' + n]; if (N) for (let r = 0; r < ns[n]; r++) s += N.cost[r] || 0; }
    return s;
  },
  reqMet(N) { return N.req.every(([n, r]) => this.rank(N.tree, n) >= r); },
  canLearn(key) {
    const N = NODE_BY_KEY[key]; if (!N) return false;
    const r = this.rank(N.tree, N.id);
    return this.learnedTree(N.tree) && r < N.max && this.reqMet(N) && this.points() >= N.cost[r];
  },
  learn(key) {
    if (!this.canLearn(key)) return false;
    const N = NODE_BY_KEY[key], ns = this.data.nodes[N.tree] = this.data.nodes[N.tree] || {};
    ns[N.id] = (ns[N.id] || 0) + 1;
    if (N.type === 'skill' && ns[N.id] === 1 && !this.data.slots.includes(key)) {   // erste Technik gleich auf eine freie Taste
      const i = this.data.slots.indexOf(null); if (i >= 0) this.data.slots[i] = key;
    }
    this.changed(true); return true;
  },
  // ----- Trees lernen und verlernen -----
  learnTree(id) {
    const D = this.data;
    if (!this.unlocked(id) || D.trees.includes(id) || D.trees.length >= TREE_SLOTS) return false;
    D.trees.push(id); this.changed(true); return true;
  },
  // Bedingung neu starten: Fortschritt zählt erst ab jetzt
  resetReq(id) { const u = this.unlockReq(SKILL_BY_ID[id], true); this.data.redo[id] = u.stat ? (this.data.stats[u.stat] || 0) : 0; },
  // Verlernen: der Tree ist komplett weg und muss wie beim ersten Mal neu freigeschaltet werden
  forgetTree(id) {
    const D = this.data;
    D.trees = D.trees.filter(x => x !== id);
    D.unlocked = D.unlocked.filter(x => x !== id);
    this.resetReq(id);
    delete D.nodes[id];                               // Punkte sind damit wieder frei
    D.slots = D.slots.map(k => k && NODE_BY_KEY[k].tree === id ? null : k);
    if (id === 'gumiho') G.effects = G.effects.filter(f => !(f instanceof FoxOrb));
    this.changed(true);
  },
  equip(id) { return this.learnTree(id); },           // Kurzform (Tutorial)
  grantFree(key) {                                    // geschenkter Knoten (Tutorial): kostet keinen Punkt
    const N = NODE_BY_KEY[key]; if (!N || !this.learnedTree(N.tree) || this.rank(N.tree, N.id)) return;
    this.data.bonus += N.cost[0]; this.learn(key);
  },
  // ----- Tasten 1-5 -----
  setSlot(i, key) {
    const D = this.data;
    if (key) { const N = NODE_BY_KEY[key]; if (!N || N.type !== 'skill' || !this.rank(N.tree, N.id)) return; D.slots = D.slots.map(k => k === key ? null : k); }
    D.slots[i] = key || null; this.changed(true);
  },
  slot(i) {
    const key = this.data.slots[i]; if (!key) return null;
    const N = NODE_BY_KEY[key], r = this.rank(N.tree, N.id); if (!r) return null;
    const T = SKILL_BY_ID[N.tree];
    return { key, N, T, name: N.name, col: T.col, fn: N.fn, rank: r,
      lv: T.classic ? (this.has(T.id, 3) ? 3 : 1) : r,
      ki: Math.ceil(N.ki * (T.classic && r >= 2 ? 0.7 : 1)) };
  },
  anySlot() { return this.data.slots.some(k => k && this.slot(this.data.slots.indexOf(k))); },
  kiMul() { return 1 + 0.25 * this.data.trees.filter(id => this.rank(id, 'quelle')).length; },

  // ----- Erfahrung und Level -----
  gainXP(n) {
    const D = this.data;
    if (!n || D.level >= LEVEL_MAX) return;
    D.xp += Math.round(n * (1 + (typeof Traits !== 'undefined' ? Traits.get('xp') : 0) / 100)); this.dirty = this.ui = true;
    let up = false;
    while (D.level < LEVEL_MAX && D.xp >= xpNeed(D.level)) { D.xp -= xpNeed(D.level); D.level++; up = true; }
    if (D.level >= LEVEL_MAX) D.xp = 0;
    if (up) {
      this.lvlT = 200;
      const P = G.player;
      if (P) FX.burst(P.x, P.y - 24, ['#f2c14e', '#ffffff', '#ffe29a'], 30, 2.6, 2, 34, -0.03);
      this.changed(true);
    }
  },

  // Zähler für die Freischalt-Bedingungen
  // Bedingung zum (Wieder-)Freischalten: nach dem Verlernen gilt redo, falls der Tree eins hat
  unlockReq(T, again = T.id in this.data.redo) { return again && T.redo || T.unlock; },
  track(k, n = 1, max = false) {
    const D = this.data, s = D.stats, before = s[k] || 0;
    s[k] = max ? Math.max(before, n) : before + n;
    if (s[k] === before && !max) return;
    if (s[k] !== before) this.dirty = this.ui = true;
    // Erst nach Kapitel 1 (Dorf gerettet) können weitere Trees erscheinen; Zähler laufen aber schon
    const open = (s.chapter1 || 0) >= 1;
    // Alle 3 Plätze belegt: es lässt sich nichts Neues erspielen, Fortschritt zählt erst wieder mit freiem Platz
    if (D.trees.length >= TREE_SLOTS) {
      for (const T of SKILL_TREES) if (!this.unlocked(T.id) && this.unlockReq(T, true).stat) this.resetReq(T.id);
      return;
    }
    for (const T of SKILL_TREES) {
      const u = this.unlockReq(T), base = D.redo[T.id];
      if (!u.stat || this.unlocked(T.id) || !(open || u.stat === 'chapter1')) continue;
      // verlernt: Zähler ab dem Verlernen; Bestwerte (Kombo, Stil) müssen neu erreicht werden
      const best = u.stat === 'combo' || u.stat === 'styleS';
      const v = base === undefined ? (s[u.stat] || 0) : best ? (u.stat === k ? n : 0) : (s[u.stat] || 0) - base;
      if (v >= u.n) {
        this.discover(T.id);
        return;                    // höchstens einer pro Ereignis, damit jede Meldung zu sehen ist
      }
    }
  },
  discover(id) {
    if (this.unlocked(id)) return;
    const T = SKILL_BY_ID[id];
    if (this.data.trees.length >= TREE_SLOTS) {        // kein Platz: der Tree verfällt
      G.msg = { text: '3 TREES GELERNT', sub: 'ERST EINEN VERLERNEN, DANN ' + T.short + ' NEU ERSPIELEN', t: 180 };
      return;
    }
    this.data.unlocked.push(id); delete this.data.redo[id];
    this.learnTree(id);
    G.msg = { text: 'NEUER SKILL-TREE', sub: T.short + ' · IM MENÜ UNTER SKILL-BAUM', t: 180 };
    this.changed(true);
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
