'use strict';
// ============================================================
//  Völker, Waffen, Rüstungen – alles in Gewichtsklassen
//  0 = Leicht, 1 = Mittel, 2 = Schwer
//
//  Regel: Jedes Volk kann alles tragen. Ist ein Teil schwerer als die
//  Klasse des Volkes, gibt es pro Stufe Abzüge:
//    Waffe zu schwer   -> Angriffe 25 % langsamer
//    Rüstung zu schwer -> 12 % langsamer laufen/dashen, 5 % weniger Sprungkraft
// ============================================================

const WEIGHT = ['Leicht', 'Mittel', 'Schwer'];
const WEIGHT_COL = ['#7fd1ff', '#f2c14e', '#ff7a59'];
const PENALTY = { weapon: 0.25, move: 0.12, jump: 0.05 };

const RACES = [
  { id: 'tengu', name: 'Tengu', w: 0, build: 'light', feat: 'wings',
    desc: 'Gefiederte Bergkrieger. Sehr schnell und mit einem dritten Sprung in der Luft.',
    hp: 80, run: 2.4, jump: -6.1, dash: 6.0, kb: 1.25, airJumps: 2 },
  { id: 'kitsune', name: 'Kitsune', w: 0, build: 'light', feat: 'fox',
    desc: 'Fuchsgeister in Menschengestalt. Flink, und nach dem Dash noch kurz unverwundbar.',
    hp: 85, run: 2.35, jump: -6.0, dash: 5.8, kb: 1.2, dashIF: 16 },
  { id: 'mensch', name: 'Mensch', w: 1, build: 'medium', feat: null,
    desc: 'Ausgeglichen in allem. Zu schwere Ausrüstung bremst Menschen nur halb so stark.',
    hp: 100, run: 2.1, jump: -5.8, dash: 5.4, kb: 1, adapt: true },
  { id: 'vanara', name: 'Vanara', w: 1, build: 'medium', feat: 'monkey',
    desc: 'Affenvolk aus den Wäldern. Schwebt bei Luftangriffen länger in der Luft.',
    hp: 95, run: 2.2, jump: -6.0, dash: 5.4, kb: 1, airHang: 0.2 },
  { id: 'affe', name: 'Affe', w: 0, build: 'light', feat: 'monkey',
    desc: 'Steinaffen vom Blumenfruchtberg. Springen am höchsten und hängen lange in der Luft. Man sagt, einer von ihnen wurde König.',
    hp: 85, run: 2.3, jump: -6.3, dash: 5.6, kb: 1.15, airHang: 0.18 },
  { id: 'oniblut', name: 'Oni-Blut', w: 2, build: 'heavy', feat: 'horns',
    desc: 'Nachfahren der Oni. Viel Leben, wird kaum weggeschleudert und fängt sich schneller.',
    hp: 130, run: 1.85, jump: -5.5, dash: 4.8, kb: 0.55, hurtT: 13 },
  { id: 'rakshasa', name: 'Rakshasa', w: 2, build: 'heavy', feat: 'tusks',
    desc: 'Gestaltwandler mit Raubtierkraft. Alle Treffer machen 15 % mehr Schaden.',
    hp: 120, run: 1.9, jump: -5.5, dash: 4.9, kb: 0.7, dmg: 1.15 },
];

// Haut- bzw. Fell-/Gefiederfarben je Volk (Charakter-Erstellung zeigt nur die passenden)
const RACE_SKINS = {
  tengu:    ['#2b2b3a', '#3d3550', '#4a3a2a', '#b8352a'],   // Krähengefieder schwarz, indigo, braun · roter Berg-Tengu
  kitsune:  ['#f2d6b0', '#e8c49a', '#f3e9dc', '#d9a477'],
  mensch:   ['#f2c9a0', '#d9a477', '#a86f48', '#6e4630'],
  vanara:   ['#8a5a34', '#b07a44', '#c9a060', '#5a4a44'],   // Fell
  affe:     ['#b8862e', '#8a6a4a', '#d8b070', '#6a6a72'],   // goldbraun, braun, sandfarben, grau
  oniblut:  ['#b8352a', '#3d6fb5', '#4a8a4a', '#7a4a9a'],   // rote, blaue, grüne, violette Oni
  rakshasa: ['#d9822b', '#c9a24a', '#3a3f6e', '#e8e0d0'],   // Tiger orange, gold, nachtblau, weiß
};

// Jede Waffe hat ihr eigenes Moveset (moves.js). Tempo und Reichweite stecken dort in den Angriffen;
// dmg ist ein zusätzlicher Schadensfaktor, reach/tempo dienen nur der Anzeige.
const WEAPONS = [
  { id: 'faust', name: 'Wickelfäuste', w: 0, dmg: 1.0, reach: 0, speed: 1, tempo: 'sehr schnell',
    desc: 'Schläge, Tritte und Palmstoss. Die Grundtechnik.' },
  { id: 'tanto', name: 'Tantō', w: 0, dmg: 1.1, reach: 6, speed: 1, tempo: 'sehr schnell',
    desc: '4er-Kette mit Wirbelklinge, Schattenstich als Sprint-Stoss, 3 Luftschnitte.' },
  { id: 'bo', name: 'Bō-Stab', w: 1, dmg: 1.12, reach: 16, speed: 1, tempo: 'mittel',
    desc: 'Rundschläge treffen auch hinter dir. Feger schleudert hoch, Wirbelstab trifft 4-mal.' },
  { id: 'jian', name: 'Jian', w: 1, dmg: 1.15, reach: 14, speed: 1, tempo: 'schnell',
    desc: 'Hieb, Rückhand, Durchstoss. Himmelsschnitt von oben mit viel Schaden.' },
  { id: 'kanabo', name: 'Kanabō', w: 2, dmg: 1.2, reach: 18, speed: 1, tempo: 'langsam',
    desc: 'Unaufhaltsam: beim Ausholen nicht zu unterbrechen. Erdbrecher schickt eine Bodenwelle.' },
  { id: 'guandao', name: 'Guandao', w: 2, dmg: 1.1, reach: 28, speed: 1, tempo: 'langsam',
    desc: 'Riesige Bögen um dich herum, Drachenwirbel, Hakenzug zieht Gegner zu dir.' },
];

const ARMORS = [
  { id: 'gewand', name: 'Reisegewand', w: 0, def: 0.05, desc: 'Stoff. Kaum Schutz, keine Last.' },
  { id: 'lamellen', name: 'Lamellenrüstung', w: 1, def: 0.2, desc: 'Verschnürte Lederplättchen mit Schulterstück.' },
  { id: 'panzer', name: 'Ō-Yoroi', w: 2, def: 0.35, desc: 'Schwere Plattenrüstung mit Helm und Schulterschilden.' },
];

const byId = (list, id) => list.find(x => x.id === id) || list[0];

// Grundtempo des Spiels: höher = schneller (Laufen, Dash, Sprungkraft), atk < 1 = kürzere Angriffe
const TEMPO = { run: 1.22, dash: 1.15, jump: 1.1, atk: 0.85 };

function computeStats(L) {
  const R = byId(RACES, L.race), W = byId(WEAPONS, L.weapon), A = byId(ARMORS, L.armor);
  const soft = R.adapt ? 0.5 : 1;
  const lw = typeof Traits !== 'undefined' ? Traits.get('lightW') : 0, la = typeof Traits !== 'undefined' ? Traits.get('lightA') : 0;   // Traits: Teile zählen leichter
  const overW = Math.max(0, W.w - lw - R.w) * soft, overA = Math.max(0, A.w - la - R.w) * soft;
  const move = 1 - PENALTY.move * overA, jumpMul = 1 - PENALTY.jump * overA;
  const s = {
    race: R, weapon: W, armor: A, overW, overA,
    maxHp: R.hp,
    run: R.run * move * TEMPO.run, dash: R.dash * move * TEMPO.dash,
    jump: R.jump * jumpMul * TEMPO.jump, airJump: R.jump * 0.9 * jumpMul * TEMPO.jump, airJumps: R.airJumps || 1,
    dashIF: R.dashIF || 8, kb: R.kb, hurtT: R.hurtT || 22, airHang: R.airHang || 0.35,
    atkSpeed: W.speed * (1 + PENALTY.weapon * overW) * TEMPO.atk,
    dmg: W.dmg * (R.dmg || 1), reach: W.reach, def: A.def,
  };
  if (typeof Items !== 'undefined') { s.dmg *= 1 + UPGRADE.dmg * Items.lvl(W.id); s.def += UPGRADE.def * Items.lvl(A.id); }   // Stufen vom Schmied
  return typeof Traits !== 'undefined' ? Traits.stats(s) : s;
}
