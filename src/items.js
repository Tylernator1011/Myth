'use strict';
// ============================================================
//  Gegenstände: Waffen-Varianten, Rüstungen, Talismane, Relikte, Materialien
//  Jedes Ausrüstungsteil gibt es nur auf EINE Weise (src):
//    shop  = beim Händler kaufen       craft = beim Schmied herstellen
//    find  = in einer Truhe finden     drop  = selten von einem Gegner/Boss
//    quest = Belohnung einer Quest     base  = Grundausrüstung (Geschichte/alte Truhen)
//  Waffen-Varianten haben ein Grundmuster (base) und damit dessen Angriffe,
//  aber eigenes Aussehen (pal) und eigene Werte.
// ============================================================

for (const W of WEAPONS) W.src = { src: 'base' };
for (const A of ARMORS) A.src = { src: 'base' };

// ---------- Waffen ----------
//  [id, Name, Grundwaffe, Gewicht, Schaden, Tempo-Faktor, Aussehen, Herkunft, Text, Zusatzwerte]
const NEW_WEAPONS = [
  // Fäuste
  ['eisenfaust', 'Eisenfäuste', 'faust', 0, 1.08, 1, { s: 'platten', b: '#5a5e6a', g: '#8a8e9a' }, { src: 'shop', price: 220 }, 'Eisenbeschlagene Handschuhe.'],
  ['tigerkrallen', 'Tigerkrallen', 'faust', 0, 1.12, 1, { s: 'krallen', b: '#c98a2b', g: '#f3ede0' }, { src: 'craft', mats: { fell: 6, eisenerz: 1 }, mon: 120 }, 'Krallen aus Donnerfell und Eisen. Treffer laden mehr Ki.', { ki: 10 }],
  ['donnerfaust', 'Donnerhandschuhe', 'faust', 0, 1.16, 1, { s: 'donner', b: '#3d6fb5', g: '#ffe066' }, { src: 'find', room: 'reisfelder' }, 'Knistern bei jedem Schlag. Liegen irgendwo auf den Reisterrassen.', { crit: 5 }],
  // Tantō
  ['kaiken', 'Kaiken', 'tanto', 0, 1.12, 1, { s: 'aikuchi', h: '#2a1a3a', g: '#c0c8d0', b: '#e8eef4' }, { src: 'shop', price: 260 }, 'Kurzer Dolch der Hofdamen. Schlicht und scharf.'],
  ['kappadolch', 'Kappa-Dolch', 'tanto', 0, 1.16, 1, { s: 'blatt', h: '#2f6a52', g: '#4f9a7a', b: '#bfe8d0' }, { src: 'craft', mats: { schuppe: 8 }, mon: 100 }, 'Klinge aus gehärteten Kappa-Schuppen.', { 'vs.kappa': 15 }],
  ['schattenklinge', 'Schattenklinge', 'tanto', 0, 1.2, 0.95, { s: 'schatten', h: '#120c18', g: '#4a3a6a', b: '#8a7aa8', len: 1.2 }, { src: 'find', room: 'nebelwald' }, 'Fast unsichtbar im Nebel. Etwas schneller als andere Dolche.'],
  // Bō
  ['bambusstab', 'Bambusstab', 'bo', 0, 1.06, 0.95, { s: 'bambus', h: '#8aa83a', g: '#5a7a2a', len: 0.95 }, { src: 'shop', price: 240 }, 'Leicht wie eine Feder: zählt als leichte Waffe.'],
  ['eisenstab', 'Eisenstab', 'bo', 1, 1.2, 1.03, { s: 'eisen', h: '#46404f', g: '#8a8e9a' }, { src: 'craft', mats: { horn: 4, eisenerz: 3 }, mon: 150 }, 'Schwer und hart. Oni-Horn an beiden Enden.'],
  ['ruyi', 'Ruyi Jingu Bang', 'bo', 1, 1.26, 1, { s: 'ruyi', h: '#c9a24a', g: '#c8372d', len: 1.15 }, { src: 'find', room: 'kranichpass' }, 'Der goldgebänderte Stab des Affenkönigs. Länger als jeder andere Stab.'],
  ['maehnenstab', 'Mähnenstab', 'bo', 1, 1.24, 1, { s: 'flamme', h: '#2f6a52', g: '#ff7a2a', len: 1.05 }, { src: 'craft', mats: { maehne: 5, hauer: 1 }, mon: 200 }, 'Aus Fengxis Glutmähne. Die Enden glühen.', { 'vs.fengxi': 15 }],
  // Jian
  ['gelehrtenschwert', 'Gelehrtenschwert', 'jian', 1, 1.14, 0.97, { s: 'gelehrter', h: '#2a1a3a', g: '#7fd6c8', b: '#e8eef4' }, { src: 'shop', price: 380 }, 'Leicht und ausgewogen. Etwas schneller als ein normales Jian.'],
  ['blitzklinge', 'Blitzklinge', 'jian', 1, 1.2, 1, { s: 'blitz', h: '#3d6fb5', g: '#ffe066', b: '#cfe8ff' }, { src: 'craft', mats: { fell: 8, eisenerz: 2 }, mon: 180 }, 'In Donnerfell gehärtet. Funken beim Treffen.', { 'vs.raiju': 20 }],
  ['drachenjian', 'Drachenschwert', 'jian', 1, 1.26, 1, { s: 'drache', h: '#6a1a1a', g: '#e8b43a', b: '#fff2d0', len: 1.1 }, { src: 'find', room: 'perlenbucht' }, 'Ein altes Schwert mit Drachenkopf am Griff. Angeblich aus dem Meer gezogen.'],
  ['hauerklinge', 'Hauerklinge', 'jian', 1, 1.25, 1, { s: 'hauer', h: '#2f6a52', g: '#d88a7a', b: '#f0e4d0' }, { src: 'craft', mats: { hauer: 3, eisenerz: 2 }, mon: 200 }, 'Aus einem Hauer von Fengxi geschliffen.', { boss: 10 }],
  // Kanabō
  ['eichenkeule', 'Eichenkeule', 'kanabo', 2, 1.18, 1, { s: 'eiche', h: '#6b4a2e', g: '#8a6a44' }, { src: 'shop', price: 360 }, 'Schlichte Keule aus Eichenholz.'],
  ['onikeule', 'Oni-Keule', 'kanabo', 2, 1.28, 1.02, { s: 'oni', h: '#55505e', g: '#c8ccd4', len: 1.1 }, { src: 'drop', from: 'oni', chance: 0.03 }, 'Die Keule eines Oni-Kriegers. Fällt sehr selten, wenn ein Oni besiegt wird.', { 'vs.oni': 15 }],
  ['keilerkeule', 'Keilerkeule', 'kanabo', 2, 1.3, 1, { s: 'keiler', h: '#2f6a52', g: '#f0e4d0' }, { src: 'craft', mats: { hauer: 2, schwarte: 4 }, mon: 200 }, 'Mit Fengxis Hauern beschlagen.', { poise: 25 }],
  // Guandao
  ['mondsichel', 'Mondsichel', 'guandao', 2, 1.12, 1, { s: 'mond', h: '#3a2a4a', g: '#c0c8d0', b: '#e8f0ff' }, { src: 'shop', price: 420 }, 'Helle Klinge wie eine Mondsichel.'],
  ['gakisense', 'Gaki-Sense', 'guandao', 2, 1.18, 1, { s: 'sense', h: '#3a3442', g: '#8a7a9a', b: '#c8b8d8' }, { src: 'craft', mats: { asche: 10, eisenerz: 2 }, mon: 180 }, 'Aus Gaki-Asche gegossen. Treffer heilen manchmal.', { leech: 6 }],
  ['fengxizorn', 'Fengxis Zorn', 'guandao', 2, 1.36, 1, { s: 'glut', h: '#1a2a24', g: '#ff7a2a', b: '#ffb347', len: 1.08 }, { src: 'drop', from: 'fengxi', chance: 0.04 }, 'Eine Klinge, die aus Fengxis Glut geboren wurde. Fällt nur sehr selten, wenn Fengxi besiegt wird.', { dmg: 5, 'vs.fengxi': 10 }],
];
for (const [id, name, base, w, dmg, speed, pal, src, desc, m] of NEW_WEAPONS) {
  const B = WEAPONS.find(x => x.id === base);
  WEAPONS.push({ id, name, base, w, dmg, speed, pal, src, m, reach: Math.round(B.reach * (pal.len || 1)), tempo: B.tempo, desc: desc + ' ' + B.desc });
}

// ---------- Rüstungen ----------
//  [id, Name, Grundform, Gewicht, Schutz, Aussehen, Herkunft, Text, Zusatzwerte]
const NEW_ARMORS = [
  ['wanderkutte', 'Wanderkutte', 'gewand', 0, 0.08, { s: 'kutte', cloth: '#5a4a3a' }, { src: 'shop', price: 200 }, 'Robuster Stoff für lange Reisen.'],
  ['kappahaut', 'Kappa-Schuppenhemd', 'gewand', 0, 0.12, { s: 'schuppen', cloth: '#2f6a52' }, { src: 'craft', mats: { schuppe: 10 }, mon: 120 }, 'Leicht, glatt und erstaunlich zäh.'],
  ['nebelmantel', 'Nebelmantel', 'gewand', 0, 0.12, { s: 'nebel', cloth: '#8a8a9a' }, { src: 'find', room: 'kranichsee' }, 'Grauer Mantel, in dem man fast verschwindet.', { dodge: 6 }],
  ['maehnenmantel', 'Mähnenmantel', 'gewand', 0, 0.16, { s: 'maehne', cloth: '#d8402a' }, { src: 'craft', mats: { maehne: 6 }, mon: 150 }, 'Aus Fengxis Glutmähne gewebt. Wärmt und schützt.', { hp: 10 }],
  ['lederharnisch', 'Lederharnisch', 'lamellen', 1, 0.22, { s: 'gurte', leather: '#5a3a24', leather2: '#7a5236' }, { src: 'shop', price: 450 }, 'Dunkles, gehärtetes Leder.'],
  ['raijuharnisch', 'Donnerfell-Harnisch', 'lamellen', 1, 0.25, { s: 'fell', leather: '#3d6fb5', leather2: '#ffe066' }, { src: 'craft', mats: { fell: 10, eisenerz: 2 }, mon: 200 }, 'Knistert leise. Schneller auf den Beinen.', { run: 4 }],
  ['keilerkoenig', 'Rüstung des Keilerkönigs', 'lamellen', 1, 0.32, { s: 'keiler', leather: '#2f6a52', leather2: '#e8b43a' }, { src: 'drop', from: 'fengxi', chance: 0.04 }, 'Fengxis eigene Panzerschuppen. Fällt nur sehr selten, wenn Fengxi besiegt wird.', { dmg: 5, hp: 15 }],
  ['samurai', 'Samurai-Rüstung', 'panzer', 2, 0.38, { s: 'kabuto', iron: '#6a1a1a', gold: '#e8b43a' }, { src: 'shop', price: 1200 }, 'Rot lackierte Rüstung eines Fürstenhauses.'],
  ['onipanzer', 'Oni-Panzer', 'panzer', 2, 0.4, { s: 'onihelm', iron: '#2a2630', gold: '#c8372d' }, { src: 'craft', mats: { horn: 8, eisenerz: 4 }, mon: 300 }, 'Aus Oni-Hörnern geschmiedet.', { kbIn: 20 }],
  ['schwartenpanzer', 'Schwartenpanzer', 'panzer', 2, 0.42, { s: 'schwarte', iron: '#2f6a52', gold: '#d88a7a' }, { src: 'craft', mats: { schwarte: 8, eisenerz: 3 }, mon: 300 }, 'Fengxis dicke Schwarte über Eisen.', { def: 3 }],
];
for (const [id, name, base, w, def, pal, src, desc, m] of NEW_ARMORS) ARMORS.push({ id, name, base, w, def, pal, src, m, desc });

// ---------- Talismane: nur passive Wirkungen ----------
const TALISMANS = [
  { id: 'omamori_hp', name: 'Omamori der Gesundheit', col: '#e0503a', k: '命', m: { hp: 15 }, desc: '+15 maximales Leben.', src: { src: 'shop', price: 350 } },
  { id: 'omamori_mon', name: 'Glücks-Omamori', col: '#ffd36b', k: '福', m: { mon: 20 }, desc: 'Gegner lassen 20 % mehr Mon fallen.', src: { src: 'shop', price: 400 } },
  { id: 'reisglocke', name: 'Reisglöckchen', col: '#f2c14e', k: '鈴', m: { xp: 12 }, desc: '+12 % Erfahrung.', src: { src: 'shop', price: 450 } },
  { id: 'jade', name: 'Jade-Anhänger', col: '#7fd6c8', k: '玉', m: { ki: 15 }, desc: '+15 % Ki aus Treffern.', src: { src: 'shop', price: 500 } },
  { id: 'kappaperle', name: 'Kappa-Perle', col: '#4f9a7a', k: '珠', m: { heal: 1 }, desc: 'Jeder Sieg heilt 1 Leben.', src: { src: 'craft', mats: { schuppe: 6 }, mon: 100 } },
  { id: 'gakimaske', name: 'Gaki-Maske', col: '#b8a8c8', k: '面', m: { leech: 8 }, desc: 'Treffer heilen mit 8 % Chance 1 Leben.', src: { src: 'craft', mats: { asche: 8 }, mon: 120 } },
  { id: 'donnerperle', name: 'Donnerperle', col: '#e8d44d', k: '雷', m: { crit: 6 }, desc: '6 % Chance auf kritische Treffer.', src: { src: 'craft', mats: { fell: 6 }, mon: 120 } },
  { id: 'oniamulett', name: 'Oni-Hornamulett', col: '#d9473b', k: '鬼', m: { dmg: 6 }, desc: '+6 % Schaden.', src: { src: 'craft', mats: { horn: 5 }, mon: 150 } },
  { id: 'irrlicht', name: 'Irrlicht-Laterne', col: '#7af0ff', k: '灯', m: { kiKill: 5, kiCost: 5 }, desc: 'Siege geben 5 Ki, Techniken 5 % billiger.', src: { src: 'craft', mats: { funke: 5 }, mon: 120 } },
  { id: 'stierjoch', name: 'Stierjoch', col: '#8a4a3a', k: '牛', m: { kbIn: 30, hp: 10 }, desc: 'Du wirst 30 % weniger weggestoßen, +10 Leben.', src: { src: 'craft', mats: { stierhorn: 4 }, mon: 150 } },
  { id: 'himmelsschleier', name: 'Himmelsschleier', col: '#fffaf0', k: '天', m: { dodge: 5, jump: 5 }, desc: '5 % Ausweichen, höhere Sprünge.', src: { src: 'craft', mats: { seide: 4 }, mon: 150 } },
  { id: 'hauerzahn', name: 'Hauer-Talisman', col: '#d88a7a', k: '牙', m: { boss: 10, poise: 20 }, desc: '+10 % Schaden gegen Bosse, ihre Haltung bricht schneller.', src: { src: 'craft', mats: { hauer: 4 }, mon: 150 } },
  { id: 'fuchsjuwel', name: 'Fuchsjuwel', col: '#f08a3c', k: '狐', m: { dodge: 6, dashIF: 3 }, desc: '6 % Ausweichen, längere Unverwundbarkeit beim Dash.', src: { src: 'find', room: 'kirschhuegel' } },
  { id: 'kranichfeder', name: 'Kranichfeder', col: '#e8f0ff', k: '鶴', m: { jump: 10, run: 5 }, desc: 'Höhere Sprünge, schneller laufen.', src: { src: 'find', room: 'bergpfad' } },
  { id: 'mondspiegel', name: 'Mondspiegel', col: '#c9b4ff', k: '鏡', m: { parry: 3, parryKi: 10 }, desc: 'Längeres Parade-Fenster, Paraden geben 10 Ki.', src: { src: 'find', room: 'sturmklippen' } },
];

// ---------- Relikte: eines pro Boss, mit eigener Wirkung ----------
const RELICS = [
  { id: 'r_gozan', name: 'Kriegshorn des Gōzan', boss: 'Gōzan', col: '#c9a24a', k: '角', m: { 'vs.oni': 15, 'relic.gozan': 1 },
    desc: 'Jeder 10. Treffer einer Kombo lässt zwei Schockwellen über den Boden rollen. +15 % Schaden gegen Oni.',
    src: { src: 'quest', quest: 'gozan1', text: 'Quest des Ältesten: Das Erbe des Kommandanten' } },
  { id: 'r_fengxi', name: 'Herz des Keilers', boss: 'Fengxi', col: '#ff7a2a', k: '猪', m: { hp: 15, 'relic.fengxi': 1 },
    desc: 'Fällt dein Leben unter 35 %, packt dich die Raserei: 20 % Leben zurück und 8 Sekunden +25 % Schaden (alle 60 Sekunden). +15 Leben.',
    src: { src: 'craft', mats: { glutherz: 2, maehne: 4, hauer: 2 }, mon: 400 } },
];

// ---------- Materialien und Verbrauchsgüter ----------
const MATERIALS = {
  schuppe: { name: 'Kappa-Schuppe', col: '#4f9a7a', k: '鱗', from: 'Kappas' },
  asche: { name: 'Gaki-Asche', col: '#b8a8c8', k: '灰', from: 'Gaki' },
  horn: { name: 'Oni-Horn', col: '#d9473b', k: '角', from: 'Oni' },
  fell: { name: 'Donnerfell', col: '#e8d44d', k: '毛', from: 'Raijū' },
  funke: { name: 'Irrlicht-Funke', col: '#7af0ff', k: '火', from: 'Irrlichtern (Tiefe Höhle)' },
  stierhorn: { name: 'Stierhorn', col: '#8a4a3a', k: '牛', from: 'Gozu und Mezu' },
  seide: { name: 'Himmelsseide', col: '#fffaf0', k: '絹', from: 'Himmelssoldaten' },
  eisenerz: { name: 'Eisenerz', col: '#8a8e9a', k: '鉄', from: 'dem Händler in Kirihara', price: 60 },
  hauer: { name: 'Fengxi-Hauer', col: '#f0e4d0', k: '牙', from: 'Fengxi' },
  maehne: { name: 'Glutmähne', col: '#ff7a2a', k: '炎', from: 'Fengxi' },
  schwarte: { name: 'Keilerschwarte', col: '#2f6a52', k: '皮', from: 'Fengxi' },
  affenhaar: { name: 'Goldenes Affenhaar', col: '#e8b43a', k: '猴', from: 'Affen am Blumenfruchtberg' },
  glutherz: { name: 'Glutherz', col: '#ff3b3b', k: '心', from: 'Fengxi (nicht jedes Mal)' },
};
const CONSUMABLES = {
  onigiri: { name: 'Onigiri', col: '#f3e9dc', k: '飯', price: 40, desc: 'Heilt 25 Leben.', use: P => { P.hp = Math.min(P.maxHp, P.hp + 25); } },
  heiltrank: { name: 'Heiltrank', col: '#7dff9a', k: '薬', price: 120, desc: 'Heilt die Hälfte deines Lebens.', use: P => { P.hp = Math.min(P.maxHp, P.hp + Math.round(P.maxHp / 2)); } },
  kitee: { name: 'Ki-Tee', col: '#7fd1ff', k: '茶', price: 80, desc: 'Füllt dein Ki ganz auf.', use: P => { P.ki = KI_MAX; } },
};
// Gegner lassen Materialien fallen (Chance je Sieg)
const MAT_DROPS = { kappa: ['schuppe', 0.75], gaki: ['asche', 0.75], oni: ['horn', 0.7], raiju: ['fell', 0.75], onibi: ['funke', 0.8],
  gozu: ['stierhorn', 0.75], mezu: ['stierhorn', 0.75], tianbing: ['seide', 0.7], affe: ['affenhaar', 0.75], affenkrieger: ['affenhaar', 0.8] };

// Verbessern beim Schmied: Stufe +1 bis +3
const UPGRADE = { max: 3, dmg: 0.06, def: 0.03, mon: 150,
  // Material je Waffen-/Rüstungsart, wenn das Teil kein eigenes Rezept hat
  mat: { faust: 'fell', tanto: 'schuppe', bo: 'horn', jian: 'fell', kanabo: 'horn', guandao: 'asche', gewand: 'schuppe', lamellen: 'fell', panzer: 'horn' } };
function gearName(it) { const n = typeof Items !== 'undefined' ? Items.lvl(it.id) : 0; return it.name + (n ? ' +' + n : ''); }

// Fundorte: Truhen, die in diesen Gebieten zusätzlich stehen
const FIND_CHESTS = [...WEAPONS, ...ARMORS, ...TALISMANS].filter(x => x.src && x.src.src === 'find' && x.src.room);

const wBase = id => { const W = WEAPONS.find(x => x.id === id); return W ? W.base || W.id : 'faust'; };
const GEAR_KINDS = { weapons: WEAPONS, armors: ARMORS, talismans: TALISMANS, relics: RELICS };
function gearOf(id) {
  for (const k in GEAR_KINDS) { const it = GEAR_KINDS[k].find(x => x.id === id); if (it) return { kind: k, it }; }
  return null;
}
