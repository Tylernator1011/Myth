'use strict';
// ============================================================
//  Offene Welt: drei Reiche aus verbundenen Räumen
//    Menschenwelt  – Kirihara (Mitte), Bambushain, Kappa-Teich, Bergpfad, Gipfel
//    Himmel        – Wolkentor, Wolkenmeer, Jadepalast, Donnergipfel   (über dem Gipfel)
//    Unterwelt     – Höhle, Yomi-Tor, Sanzu-Fluss, Knochenfeld, Halle des Enma (unter dem Bambushain)
//
//  Ein Raum besteht aus 16-px-Kacheln. Angaben in Kacheln (Spalte c, Zeile r):
//    solid [c, r, breite, höhe]   feste Blöcke
//    plat  [c, r, breite]         Einbahn-Plattformen (von unten durchspringbar)
//    haz   [c, r, breite, höhe]   Gefahr (Dornen, Lava, Blitze, Abgrund): Schaden + zurück
//    ene   [art, c, r]            Gegner, stehen auf Zeile r
//    shrine [c, r]                Schrein: rasten, heilen, speichern
//    chests [[c, r, inhalt]]      { w: Waffe } / { a: Rüstung } / { t: Trait }; w als Liste = erste fehlende
//    exits  { s: 'L'|'R'|'U'|'D', a, b, to }  Durchgang an einer Seite (Zeilen bzw. Spalten a..b)
//    map    [x, y, breite, höhe]  Lage auf der Karte (1 Feld ≈ 1 Bildschirm)
// ============================================================

const TILE = 16;
const REALMS = {
  mensch:    { name: 'Menschenwelt', sub: 'NINGEN-KAI · DIE WELT DER LEBENDEN', col: '#8fbf6a' },
  himmel:    { name: 'Himmel', sub: 'TENKAI · DAS REICH DER GÖTTER', col: '#f2d27a' },
  unterwelt: { name: 'Unterwelt', sub: 'YOMI · DAS REICH DER TOTEN', col: '#e0503a' },
};

const ROOMS = {
  // ================= MENSCHENWELT =================
  kirihara: { name: 'Kirihara', realm: 'mensch', legacy: 'village', map: [0, 0, 7, 1], shrineX: 2535,
    exits: [{ s: 'L', to: 'bambus' }, { s: 'R', to: 'bergpfad' }] },

  kappateich: { name: 'Kappa-Teich', realm: 'mensch', theme: 'forest', cols: 72, rows: 14, map: [-5, 0, 3, 1],
    solid: [[0, 12, 14, 2], [18, 12, 2, 2], [28, 12, 44, 2], [44, 9, 6, 3]],
    plat: [[21, 9, 6], [52, 8, 3], [58, 7, 8], [12, 7, 7]],
    haz: [[20, 13, 8, 1]],
    ene: [['kappa', 10, 12], ['kappa', 34, 12], ['kappa', 40, 12], ['gaki', 47, 9], ['kappa', 64, 12]],
    chests: [[64, 7, { w: 'jian' }]],
    exits: [{ s: 'R', a: 9, b: 11, to: 'bambus' }, { s: 'L', a: 9, b: 11, to: 'fuchswald' }, { s: 'D', a: 14, b: 17, to: 'fliesssand', need: 'sandpfad' }],
    deco: [['lantern', 6, 12], ['lantern', 31, 12]] },

  bambus: { name: 'Bambushain', realm: 'mensch', theme: 'forest', cols: 48, rows: 28, map: [-2, -1, 2, 2],
    solid: [[0, 26, 20, 2], [24, 26, 24, 2]],
    plat: [[4, 22, 6], [18, 22, 7], [12, 19, 6], [4, 16, 6], [14, 13, 8], [26, 15, 6], [34, 12, 8], [40, 8, 6], [0, 12, 4], [40, 4, 4]],
    ene: [['gaki', 8, 26], ['gaki', 32, 26], ['oni', 38, 26], ['gaki', 17, 13], ['kappa', 36, 12]],
    chests: [[44, 8, { t: 'kitsune' }]],
    exits: [{ s: 'L', a: 23, b: 25, to: 'kappateich' }, { s: 'R', a: 23, b: 25, to: 'kirihara' }, { s: 'D', a: 20, b: 23, to: 'hoehle' },
      { s: 'L', a: 9, b: 11, to: 'kirschhuegel' }, { s: 'U', a: 40, b: 43, to: 'nebelwald' }],
    deco: [['sign', 18, 26]] },

  bergpfad: { name: 'Bergpfad', realm: 'mensch', theme: 'mountain', cols: 48, rows: 42, map: [7, -2, 2, 3],
    solid: [[0, 40, 48, 2], [0, 0, 6, 34], [42, 0, 6, 37], [6, 0, 24, 2], [34, 0, 8, 2],
      [20, 33, 8, 1], [30, 30, 8, 1], [10, 24, 8, 1], [6, 21, 6, 1], [26, 15, 8, 1], [36, 12, 6, 1]],
    plat: [[10, 36, 8], [22, 27, 6], [14, 18, 8], [26, 9, 6], [27, 6, 9]],
    ene: [['oni', 24, 40], ['gaki', 24, 33], ['kappa', 12, 24], ['gaki', 29, 15], ['raiju', 20, 12]],
    exits: [{ s: 'L', a: 37, b: 39, to: 'kirihara' }, { s: 'U', a: 30, b: 33, to: 'gipfel' }, { s: 'R', a: 37, b: 39, to: 'reisfelder' }],
    deco: [['lantern', 34, 40]] },

  gipfel: { name: 'Gipfel des Kunlun', realm: 'mensch', theme: 'mountain', cols: 48, rows: 14, map: [7, -3, 2, 1],
    solid: [[0, 12, 30, 2], [34, 12, 14, 2], [42, 7, 6, 1]],
    plat: [[29, 9, 6], [8, 8, 8], [12, 4, 6], [36, 9, 4]],
    ene: [['raiju', 40, 3]],
    shrine: [20, 12],
    chests: [[45, 7, { a: 'lamellen' }]],
    exits: [{ s: 'D', a: 30, b: 33, to: 'bergpfad' }, { s: 'U', a: 12, b: 15, to: 'wolkentor', need: 'feder' }, { s: 'L', a: 9, b: 11, to: 'kranichpass' }],
    deco: [['torii', 15, 4, 46, '#e8b43a']] },

  // ================= HIMMEL =================
  wolkentor: { name: 'Wolkentor', realm: 'himmel', theme: 'heaven', cols: 48, rows: 28, map: [7, -5, 2, 2],
    solid: [[0, 26, 10, 2], [14, 26, 34, 2], [0, 12, 16, 1], [32, 12, 16, 1]],
    plat: [[8, 22, 8], [17, 19, 6], [25, 16, 6], [16, 12, 16], [20, 8, 6], [22, 4, 4]],
    shrine: [6, 12],
    exits: [{ s: 'D', a: 10, b: 13, to: 'gipfel' }, { s: 'L', a: 9, b: 11, to: 'wolkenmeer' }, { s: 'R', a: 9, b: 11, to: 'donnergipfel' }, { s: 'U', a: 22, b: 25, to: 'himmelsgarten' }],
    deco: [['torii', 40, 12, 64, '#e8b43a'], ['lamp', 33, 12], ['lamp', 46, 12], ['lamp', 30, 26]] },

  wolkenmeer: { name: 'Wolkenmeer', realm: 'himmel', theme: 'heaven', cols: 96, rows: 14, map: [3, -5, 4, 1],
    solid: [[0, 12, 12, 1], [18, 12, 8, 1], [32, 10, 6, 1], [44, 12, 10, 1], [60, 11, 6, 1], [72, 12, 8, 1], [86, 12, 10, 1]],
    plat: [[12, 10, 5], [26, 9, 5], [39, 8, 4], [54, 9, 5], [66, 8, 5], [80, 9, 5], [44, 4, 4]],
    haz: [[0, 13, 96, 1]],
    ene: [['raiju', 24, 6], ['raiju', 58, 5], ['raiju', 78, 6], ['tianbing', 48, 12]],
    chests: [[46, 4, { t: 'garuda' }]],
    exits: [{ s: 'L', a: 9, b: 11, to: 'jadepalast' }, { s: 'R', a: 9, b: 11, to: 'wolkentor' }],
    deco: [['lamp', 4, 12], ['lamp', 90, 12]] },

  jadepalast: { name: 'Jadepalast', realm: 'himmel', theme: 'palace', cols: 72, rows: 28, map: [0, -6, 3, 2],
    solid: [[0, 26, 72, 2], [0, 0, 52, 2], [56, 0, 16, 2], [6, 16, 30, 1], [44, 16, 22, 1]],
    plat: [[36, 22, 6], [40, 19, 4], [26, 12, 10], [49, 12, 4], [54, 8, 4], [51, 4, 4]],
    ene: [['tianbing', 14, 26], ['tianbing', 50, 26], ['tianbing', 20, 16], ['tianbing', 54, 16], ['raiju', 34, 7]],
    chests: [[29, 12, { a: 'panzer' }]],
    exits: [{ s: 'R', a: 23, b: 25, to: 'wolkenmeer' }, { s: 'U', a: 52, b: 55, to: 'sternenbruecke' }],
    deco: [['throne', 62, 16], ['lamp', 8, 26], ['lamp', 64, 26]] },

  donnergipfel: { name: 'Donnergipfel', realm: 'himmel', theme: 'storm', cols: 48, rows: 28, map: [9, -5, 2, 2],
    solid: [[0, 12, 8, 1], [0, 26, 48, 2], [22, 22, 4, 4]],
    plat: [[4, 22, 6], [10, 18, 6], [2, 15, 5], [17, 19, 4], [24, 16, 6], [34, 12, 6], [40, 8, 6]],
    haz: [[14, 25, 6, 1], [30, 25, 6, 1]],
    ene: [['raiju', 20, 10], ['raiju', 36, 18], ['tianbing', 40, 26]],
    chests: [[43, 8, { t: 'leigong' }]],
    exits: [{ s: 'L', a: 9, b: 11, to: 'wolkentor' }, { s: 'R', a: 23, b: 25, to: 'wolkenschlucht' }],
    deco: [['drum', 44, 26], ['drum', 8, 26]] },

  // ================= UNTERWELT =================
  hoehle: { name: 'Tiefe Höhle', realm: 'mensch', theme: 'cave', cols: 48, rows: 28, map: [-2, 1, 2, 2],
    solid: [[0, 0, 20, 2], [24, 0, 24, 2], [0, 26, 36, 2], [40, 26, 8, 2],
      [16, 8, 12, 1], [28, 22, 8, 1], [20, 18, 10, 1], [8, 14, 8, 1]],
    plat: [[19, 4, 6], [12, 11, 4], [36, 22, 6]],
    haz: [[2, 25, 4, 1]],
    ene: [['onibi', 10, 8], ['onibi', 34, 15], ['gaki', 10, 26], ['gaki', 30, 26]],
    chests: [[44, 26, { w: ['tanto', 'bo', 'kanabo'] }]],
    exits: [{ s: 'U', a: 20, b: 23, to: 'bambus' }, { s: 'D', a: 36, b: 39, to: 'yomitor', need: 'laterne' }] },

  yomitor: { name: 'Yomi-Tor', realm: 'unterwelt', theme: 'hell', cols: 48, rows: 14, map: [-2, 3, 2, 1],
    solid: [[0, 12, 48, 2]],
    plat: [[34, 8, 8], [29, 5, 4]],
    shrine: [12, 12],
    exits: [{ s: 'U', a: 36, b: 39, to: 'hoehle' }, { s: 'R', a: 9, b: 11, to: 'sanzu' }],
    deco: [['torii', 24, 12, 72, '#2a2026'], ['ghostlamp', 18, 12], ['ghostlamp', 30, 12]] },

  sanzu: { name: 'Sanzu-Fluss', realm: 'unterwelt', theme: 'hell', cols: 96, rows: 14, map: [0, 3, 4, 1],
    solid: [[0, 12, 14, 2], [22, 12, 10, 2], [40, 12, 12, 2], [60, 12, 8, 2], [76, 12, 20, 2]],
    plat: [[16, 10, 4], [34, 9, 4], [54, 10, 4], [70, 9, 4], [44, 8, 4]],
    haz: [[14, 13, 8, 1], [32, 13, 8, 1], [52, 13, 8, 1], [68, 13, 8, 1]],
    ene: [['onibi', 18, 6], ['onibi', 56, 5], ['onibi', 72, 5], ['gaki', 26, 12], ['gaki', 46, 12], ['gaki', 84, 12], ['gozu', 90, 12]],
    chests: [[46, 8, { t: 'oni' }]],
    exits: [{ s: 'L', a: 9, b: 11, to: 'yomitor' }, { s: 'R', a: 9, b: 11, to: 'knochenfeld' }],
    deco: [['bones', 6, 12], ['bones', 80, 12], ['ghostlamp', 26, 12], ['ghostlamp', 64, 12]] },

  knochenfeld: { name: 'Knochenfeld', realm: 'unterwelt', theme: 'hell', cols: 48, rows: 28, map: [4, 3, 2, 2],
    solid: [[0, 12, 10, 1], [0, 26, 40, 2], [44, 26, 4, 2], [14, 17, 8, 1], [28, 22, 8, 1]],
    plat: [[22, 20, 4], [8, 15, 4], [39, 22, 6]],
    haz: [[36, 25, 3, 1]],
    ene: [['gozu', 20, 26], ['gaki', 32, 26], ['onibi', 24, 8], ['mezu', 10, 26]],
    exits: [{ s: 'L', a: 9, b: 11, to: 'sanzu' }, { s: 'R', a: 23, b: 25, to: 'enma' }, { s: 'D', a: 40, b: 43, to: 'blutsee' }],
    deco: [['bones', 6, 26], ['bones', 14, 26], ['bones', 30, 26], ['torii', 12, 26, 48, '#3a1a1a']] },

  enma: { name: 'Halle des Enma', realm: 'unterwelt', theme: 'hell', cols: 72, rows: 14, map: [6, 4, 3, 1],
    solid: [[0, 12, 72, 2], [0, 0, 72, 2]],
    plat: [[20, 8, 8], [44, 8, 8]],
    ene: [['gozu', 40, 12], ['mezu', 52, 12], ['onibi', 30, 5], ['gaki', 22, 12]],
    chests: [[66, 12, { w: 'guandao' }]],
    exits: [{ s: 'L', a: 9, b: 11, to: 'knochenfeld' }, { s: 'R', a: 9, b: 11, to: 'aschefeld' }],
    deco: [['throne', 60, 12], ['ghostlamp', 10, 12], ['ghostlamp', 34, 12], ['ghostlamp', 58, 12]] },

  // ================= NEU: MENSCHENWELT =================
  fuchswald: { name: 'Fuchswald von Inari', realm: 'mensch', theme: 'forest', cols: 48, rows: 28, map: [-7, -1, 2, 2],
    solid: [[0, 26, 48, 2], [0, 0, 4, 23], [4, 12, 14, 1]],
    plat: [[36, 22, 6], [30, 22, 4], [28, 19, 6], [20, 16, 6], [26, 13, 4], [32, 10, 6], [42, 12, 6]],
    ene: [['gaki', 30, 26], ['kappa', 14, 26], ['gaki', 22, 16], ['oni', 38, 26], ['oni', 24, 26], ['gozu', 44, 26], ['raiju', 34, 6], ['onibi', 12, 18]],
    shrine: [8, 12],
    chests: [[34, 10, { hp: 15, n: 'Fuchsperle' }], [45, 26, { key: 'laterne', guard: true }]],
    exits: [{ s: 'R', a: 23, b: 25, to: 'kappateich' }, { s: 'R', a: 9, b: 11, to: 'kirschhuegel' }, { s: 'L', a: 23, b: 25, to: 'maulbeerhain' }],
    deco: [['torii', 10, 26, 50, '#d8402a'], ['torii', 18, 26, 50, '#d8402a'], ['torii', 26, 26, 50, '#d8402a'], ['fox', 14, 12], ['fox', 4, 12], ['lantern', 34, 26]] },

  reisfelder: { name: 'Reisterrassen', realm: 'mensch', theme: 'rice', cols: 72, rows: 14, map: [9, 0, 3, 1],
    solid: [[0, 12, 16, 2], [16, 10, 12, 4], [28, 8, 12, 6], [40, 10, 10, 4], [50, 12, 22, 2]],
    plat: [[31, 4, 6]],
    haz: [[56, 11, 3, 1]],
    ene: [['kappa', 10, 12], ['gaki', 22, 10], ['oni', 44, 10], ['kappa', 62, 12]],
    chests: [[33, 4, { hp: 15, n: 'Goldenes Reiskorn' }]],
    exits: [{ s: 'L', a: 9, b: 11, to: 'bergpfad' }, { s: 'R', a: 9, b: 11, to: 'kueste' }, { s: 'U', a: 32, b: 35, to: 'gaohof' }],
    deco: [['scarecrow', 20, 10], ['scarecrow', 46, 10], ['lantern', 66, 12]] },

  kueste: { name: 'Küste von Ise', realm: 'mensch', theme: 'coast', cols: 72, rows: 14, map: [12, 0, 3, 1],
    solid: [[0, 12, 30, 2], [40, 12, 14, 2], [62, 8, 4, 6], [68, 9, 4, 5]],
    plat: [[33, 9, 4], [55, 10, 5]],
    haz: [[30, 13, 10, 1], [54, 13, 8, 1], [66, 13, 2, 1]],
    ene: [['kappa', 20, 12], ['oni', 26, 12], ['kappa', 44, 12], ['gozu', 48, 12], ['tianbing', 52, 12], ['raiju', 58, 4], ['raiju', 66, 3]],
    shrine: [8, 12],
    chests: [[63, 8, { hp: 15, n: 'Meeresperle' }], [69, 9, { key: 'feder', guard: true }]],
    exits: [{ s: 'L', a: 9, b: 11, to: 'reisfelder' }, { s: 'R', a: 6, b: 8, to: 'perlenbucht' }],
    deco: [['torii', 66, 9, 40, '#d8402a'], ['rope', 64, 8], ['lantern', 14, 12]] },

  // ================= NEU: HIMMEL =================
  himmelsgarten: { name: 'Pfirsichgarten', realm: 'himmel', theme: 'heaven', cols: 48, rows: 28, map: [7, -7, 2, 2],
    solid: [[0, 26, 22, 2], [26, 26, 22, 2], [0, 12, 14, 1]],
    plat: [[20, 22, 8], [12, 22, 6], [6, 18, 6], [14, 15, 6], [30, 22, 6], [36, 19, 6], [40, 15, 6], [34, 11, 6], [40, 7, 6], [40, 3, 4]],
    ene: [['tianbing', 8, 26], ['tianbing', 40, 26], ['raiju', 24, 8], ['raiju', 44, 4]],
    chests: [[42, 7, { hp: 20, n: 'Pfirsich der Unsterblichkeit' }]],
    exits: [{ s: 'D', a: 22, b: 25, to: 'wolkentor' }, { s: 'L', a: 9, b: 11, to: 'sternenbruecke' }, { s: 'U', a: 40, b: 43, to: 'jadeterrassen' }],
    deco: [['peach', 6, 26], ['peach', 32, 26], ['peach', 44, 26], ['peach', 8, 12], ['lamp', 16, 26], ['lamp', 28, 26]] },

  sternenbruecke: { name: 'Sternenbrücke', realm: 'himmel', theme: 'stars', cols: 144, rows: 14, map: [1, -7, 6, 1],
    solid: [[0, 12, 8, 1], [20, 12, 8, 1], [32, 12, 8, 1], [56, 12, 6, 1], [80, 12, 8, 1], [104, 12, 6, 1], [128, 12, 16, 1]],
    plat: [[8, 10, 5], [14, 9, 5], [27, 9, 6], [40, 10, 5], [46, 9, 5], [51, 10, 4], [62, 10, 5], [68, 9, 5], [74, 10, 5],
      [88, 10, 5], [94, 9, 5], [99, 10, 4], [110, 10, 5], [116, 9, 5], [122, 10, 5], [60, 6, 4]],
    haz: [[0, 13, 28, 1], [32, 13, 112, 1]],
    ene: [['raiju', 18, 5], ['tianbing', 36, 12], ['raiju', 66, 5], ['tianbing', 84, 12], ['raiju', 100, 5], ['raiju', 120, 5], ['tianbing', 132, 12]],
    chests: [[61, 6, { hp: 15, n: 'Sternensplitter' }]],
    exits: [{ s: 'R', a: 9, b: 11, to: 'himmelsgarten' }, { s: 'D', a: 28, b: 31, to: 'jadepalast' }, { s: 'L', a: 9, b: 11, to: 'mondtempel' }],
    deco: [['lamp', 4, 12], ['lamp', 136, 12], ['lamp', 58, 12], ['lamp', 106, 12], ['torii', 84, 12, 50, '#e8b43a']] },

  // ================= NEU: UNTERWELT =================
  blutsee: { name: 'Blutteich', realm: 'unterwelt', theme: 'blood', cols: 72, rows: 14, map: [3, 5, 3, 1],
    solid: [[0, 12, 8, 2], [14, 12, 6, 2], [26, 12, 6, 2], [38, 12, 8, 2], [52, 12, 20, 2]],
    plat: [[9, 9, 4], [21, 9, 4], [33, 9, 4], [47, 9, 4], [60, 8, 4], [64, 4, 4]],
    haz: [[8, 13, 6, 1], [20, 13, 6, 1], [32, 13, 6, 1], [46, 13, 6, 1]],
    ene: [['onibi', 18, 6], ['onibi', 42, 5], ['gaki', 28, 12], ['gaki', 40, 12], ['gozu', 56, 12]],
    chests: [[55, 12, { hp: 15, n: 'Seelenstein' }]],
    exits: [{ s: 'U', a: 64, b: 67, to: 'knochenfeld' }, { s: 'L', a: 9, b: 11, to: 'nadelberg' }],
    deco: [['ghostlamp', 4, 12], ['bones', 16, 12], ['ghostlamp', 42, 12], ['bones', 68, 12]] },

  nadelberg: { name: 'Nadelberg', realm: 'unterwelt', theme: 'needle', cols: 48, rows: 28, map: [1, 5, 2, 2],
    solid: [[0, 26, 48, 2], [38, 12, 10, 1], [30, 16, 6, 1], [22, 19, 5, 1], [14, 22, 5, 1], [0, 9, 8, 1]],
    plat: [[14, 15, 4], [9, 12, 4], [4, 22, 6]],
    haz: [[10, 25, 38, 1]],
    ene: [['gaki', 32, 16], ['gaki', 24, 19], ['onibi', 20, 10], ['onibi', 40, 18], ['gaki', 8, 26]],
    shrine: [4, 26],
    chests: [[2, 9, { hp: 20, n: 'Herz des Berges' }]],
    exits: [{ s: 'R', a: 9, b: 11, to: 'blutsee' }, { s: 'L', a: 23, b: 25, to: 'wurmgruben' }],
    deco: [['torii', 44, 12, 46, '#3a1a1a'], ['bones', 30, 16]] },
};
// Bossarena: Fengxi, der gierige Keiler (links vom Fuchswald)
ROOMS.maulbeerhain = { name: 'Maulbeerhain', realm: 'mensch', theme: 'forest', cols: 48, rows: 14, map: [-9, 0, 2, 1],
  solid: [[0, 12, 48, 2], [0, 4, 2, 8]],
  plat: [[8, 8, 5], [35, 8, 5], [21, 5, 6]],
  boss: 'fengxi', bossPos: [30, 12],
  exits: [{ s: 'R', a: 9, b: 11, to: 'fuchswald', bossLock: true }, { s: 'L', a: 0, b: 3, to: 'westwind', need: 'wolke' }],
  deco: [['lantern', 44, 12], ['lantern', 5, 12]] };

const START_ROOM = 'kirihara';

// ---------- Raum aufbauen ----------
// Kacheln: 0 Luft, 1 fest, 2 Einbahn-Plattform, 3 Gefahr
function parseRoom(R) {
  const g = new Uint8Array(R.cols * R.rows);
  const fill = (c, r, w, h, v) => {
    for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) if (x >= 0 && y >= 0 && x < R.cols && y < R.rows) g[y * R.cols + x] = v;
  };
  for (const s of R.solid || []) fill(s[0], s[1], s[2], s[3], 1);
  for (const p of R.plat || []) fill(p[0], p[1], p[2], 1, 2);
  for (const h of R.haz || []) fill(h[0], h[1], h[2], h[3], 3);
  return g;
}

function loadRoom(id) {
  const R = ROOMS[id];
  if (R.legacy) {                                   // Kirihara: altes, flaches Dorf-Level
    loadLevel(R.legacy);
    LEVEL.room = R; LEVEL.roomId = id; LEVEL.h = VH; LEVEL.grid = null;
    LEVEL.lockL = -30; LEVEL.lockR = LEVEL.w + 30;   // man kann links/rechts hinausgehen
    FIRE_LEVEL = 0;
    return;
  }
  if (!R.grid) R.grid = parseRoom(R);
  LEVEL = {
    room: R, roomId: id, name: R.name, theme: R.theme, realm: R.realm,
    w: R.cols * TILE, h: R.rows * TILE, ground: R.rows * TILE,
    grid: R.grid, cols: R.cols, rows: R.rows,
    plats: [], solids: [], fires: [], lanterns: [], lockL: 0,
  };
  LEVEL.lockR = LEVEL.w;
  FIRE_LEVEL = 0;
  buildWorld();
}

// Kachel an Spalte/Zeile. Außerhalb des Raums: fest, außer in einem Durchgang (nur für den Spieler)
function tileAt(c, r, mover) {
  const L = LEVEL;
  if (c >= 0 && r >= 0 && c < L.cols && r < L.rows) return L.grid[r * L.cols + c];
  if (!mover) return 1;
  for (const e of L.room.exits) {
    if (e.need && !(typeof Explore !== 'undefined' && Explore.hasKey(e.need))) continue;   // versiegelt
    if (typeof Explore !== 'undefined' && Explore.closedExit(e)) continue;                 // Reich noch verschlossen
    if (e.bossLock && typeof Explore !== 'undefined' && Explore.bossFight()) continue;   // im Bosskampf zu
    if (e.s === 'L' && c < 0 && r >= e.a && r <= e.b) return 0;
    if (e.s === 'R' && c >= L.cols && r >= e.a && r <= e.b) return 0;
    if (e.s === 'U' && r < 0 && c >= e.a && c <= e.b) return 0;
    if (e.s === 'D' && r >= L.rows && c >= e.a && c <= e.b) return 0;
    if ((e.s === 'L' || e.s === 'R') && (c < 0 || c >= L.cols) && r < 0) return 0;   // Ecke über dem Durchgang
  }
  return 1;
}
const tileAtPx = (x, y, p) => tileAt(Math.floor(x / TILE), Math.floor(y / TILE), p);
function solidAt(x, y) { return !!LEVEL.grid && tileAtPx(x, y, false) === 1; }

// Bewegung mit Kachel-Kollision (für Spieler und Gegner)
function moveGrid(e) {
  const half = e.w / 2, pl = true;          // Spieler und Gegner können durch Durchgänge laufen
  e.wall = 0;
  // waagerecht
  e.x += e.vx;
  if (e.vx !== 0) {
    const r0 = Math.floor((e.y - e.h + 1) / TILE), r1 = Math.floor((e.y - 1) / TILE);
    const edge = e.vx > 0 ? e.x + half - 0.01 : e.x - half;
    const c = Math.floor(edge / TILE);
    for (let r = r0; r <= r1; r++) {
      if (tileAt(c, r, pl) === 1) {
        if (e.vx > 0) { e.x = c * TILE - half; e.wall = 1; } else { e.x = (c + 1) * TILE + half; e.wall = -1; }
        break;
      }
    }
  }
  // senkrecht
  const prev = e.y;
  e.y += e.vy;
  e.onGround = false; e.plat = null;
  if (e.drop > 0) e.drop--;
  const c0 = Math.floor((e.x - half + 1) / TILE), c1 = Math.floor((e.x + half - 1) / TILE);
  if (e.vy >= 0) {
    const ra = Math.floor(prev / TILE), rb = Math.floor(e.y / TILE);
    outer: for (let r = ra; r <= rb; r++) {
      const top = r * TILE;
      if (prev > top + 0.01 || e.y < top) continue;
      for (let c = c0; c <= c1; c++) {
        const t = tileAt(c, r, pl);
        if (t === 1 || (t === 2 && !(e.drop > 0))) {
          e.y = top; e.landVy = e.vy; e.vy = 0; e.onGround = true;
          if (t === 2) e.plat = { y: top };
          break outer;
        }
      }
    }
  } else {
    const rh = Math.floor((e.y - e.h) / TILE);
    for (let c = c0; c <= c1; c++) if (tileAt(c, rh, pl) === 1) { e.y = (rh + 1) * TILE + e.h; e.vy = 0; break; }
  }
}
// Berührt der Körper eine Gefahren-Kachel?
function touchesHazard(e) {
  if (!LEVEL.grid) return false;
  const c0 = Math.floor((e.x - e.w / 2 + 2) / TILE), c1 = Math.floor((e.x + e.w / 2 - 2) / TILE);
  const r0 = Math.floor((e.y - e.h + 4) / TILE), r1 = Math.floor((e.y - 1) / TILE);
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (tileAt(c, r, true) === 3) return true;
  return false;
}

// ============================================================
//  Grafik der Räume
// ============================================================
const THEMES = {
  forest:   { body: '#3a2e26', body2: '#33281f', top: '#4f8a3a', hi: '#6fb04f', plat: '#7a5a34', trim: '#4a3020', haz: 'thorns', parts: 'leaves',
              sky: ['#16261f', '#1a2e25', '#20382c', '#284234', '#324d3a', '#3e5a40', '#4c6845', '#5c784a', '#708a50'], sun: [300, 58, 13, '#fff4d0', '#f0e0b0'],
              far: ['#22352f', '#2c443b'], mid: '#18251f' },
  mountain: { body: '#4a4250', body2: '#3e3846', top: '#e8ecf4', hi: '#ffffff', plat: '#6b4a2e', trim: '#3a2418', haz: 'spikes', parts: 'snow',
              sky: ['#1d1238', '#2b1647', '#43195a', '#62215f', '#86305f', '#ad445b', '#d0625a', '#e8865f', '#f4a86a'], sun: [276, 100, 26, '#ffe6a8', '#ffc987'],
              far: ['#4b2457', '#6a3470', '#e9d6f0'], mid: '#2a1838' },
  heaven:   { body: '#e8dcc0', body2: '#dccfae', top: '#fffaf0', hi: '#ffd36b', plat: '#ffffff', trim: '#e0d8f0', haz: 'void', parts: 'sparkle', cloud: true,
              sky: ['#ffe9c4', '#ffe2bc', '#fdd8b6', '#f9ceb4', '#f3c4b6', '#ebbabc', '#e2b2c4', '#d8aacd', '#cba4d6'], sun: [290, 70, 30, '#fffbe8', '#fff0c0'],
              far: ['#fff6ee', '#ffffff'], mid: '#f4dcc8' },
  storm:    { body: '#4a4a6a', body2: '#40405e', top: '#9a9ab8', hi: '#c8c8e8', plat: '#8a8aa8', trim: '#5a5a78', haz: 'lightning', parts: 'rain', cloud: true,
              sky: ['#101028', '#141432', '#1a1a3c', '#202046', '#262650', '#2c2c5a', '#323264', '#38386e', '#3e3e78'], sun: null,
              far: ['#22223c', '#2c2c4a'], mid: '#1a1a30' },
  palace:   { body: '#6a2a2a', body2: '#5a2222', top: '#c9a24a', hi: '#ffd36b', plat: '#8a2a24', trim: '#c9a24a', haz: 'spikes', parts: 'sparkle', indoor: true,
              sky: ['#2a1014', '#301216', '#361418', '#3c161a', '#42181c', '#481a1e', '#4e1c20', '#541e22', '#5a2024'], sun: null,
              far: ['#3a1418', '#2f6b4a'], mid: '#2a0e12' },
  cave:     { body: '#2a2430', body2: '#231e28', top: '#4a4054', hi: '#5a5066', plat: '#4a3a2a', trim: '#2a2018', haz: 'spikes', parts: 'dust', indoor: true,
              sky: ['#08060c', '#0a080e', '#0c0a12', '#0e0b14', '#100c16', '#120e18', '#14101a', '#16111c', '#18121e'], sun: null,
              far: ['#141018', '#1a1520'], mid: '#0e0b12' },
  hell:     { body: '#4a2228', body2: '#402026', top: '#8a3024', hi: '#d8603a', plat: '#d8c8a8', trim: '#8a7a6a', haz: 'lava', parts: 'embers',
              sky: ['#0a0406', '#120608', '#1a080a', '#24090c', '#300b0e', '#3e0d10', '#4e1010', '#601410', '#741a10'], sun: [80, 46, 16, '#c8372d', '#8a1a1a'],
              far: ['#1a0608', '#240a0c'], mid: '#140406', liq: ['#8a1a0a', '#c8372d', '#ff7a2a', '#ffd36b'] },
  rice:     { body: '#5a4030', body2: '#523a2c', top: '#7ab040', hi: '#a8d860', plat: '#8a6038', trim: '#5a3a24', haz: 'thorns', parts: 'leaves',
              sky: ['#2a3a5a', '#3a4a6a', '#5a5a78', '#8a6a7a', '#b87a6a', '#d8906a', '#e8a868', '#f0c070', '#f8d888'], sun: [250, 118, 22, '#fff0c0', '#ffd890'],
              far: ['#5a5a7a', '#6a6a8a', '#e8e0f0'], mid: '#4a4a5a' },
  coast:    { bg: 'sea', body: '#c8b088', body2: '#bca47c', top: '#e8d8a8', hi: '#fff0c8', plat: '#8a6038', trim: '#5a3a24', haz: 'water', parts: 'sparkle',
              sky: ['#4a8ad0', '#5a96d6', '#6aa2dc', '#7aaee2', '#8abae8', '#9ac6ee', '#aad2f2', '#bad8f4', '#cadef6'], sun: [300, 40, 16, '#fffbe8', '#fff0c0'],
              far: ['#2a6aa8', '#5a9ad0', '#7a8aa0'], mid: '#2a5a88', liq: ['#1a3a6a', '#2a5a98', '#5a9ad0', '#e8f4ff'] },
  stars:    { bg: 'heaven', body: '#3a3a6a', body2: '#34345e', top: '#c8d0ff', hi: '#ffffff', plat: '#e8e8ff', trim: '#9aa0d8', haz: 'void', parts: 'sparkle', cloud: true,
              sky: ['#060818', '#0a0c22', '#0e102c', '#121436', '#161840', '#1a1c4a', '#1e2054', '#22245e', '#262868'], sun: [300, 50, 14, '#fffbe8', '#dcdcff'],
              far: ['#1a1c40', '#24264e'], mid: '#141634', starry: true },
};
THEMES.blood = Object.assign({}, THEMES.hell, { bg: 'hell', top: '#7a1a2a', hi: '#c8304a', parts: 'embers',
  sky: ['#08020a', '#10040e', '#180614', '#22081a', '#2e0a20', '#3a0c26', '#480e2c', '#561032', '#641238'], sun: [300, 50, 18, '#e0203a', '#8a0a1e'],
  liq: ['#4a0612', '#8a0a1e', '#d8203a', '#ff8a9a'] });
THEMES.needle = Object.assign({}, THEMES.hell, { bg: 'hell', haz: 'spikes', body: '#3a2a34', body2: '#34242e', top: '#5a4a5a', hi: '#8a7a8a',
  sky: ['#0a0610', '#100818', '#160a20', '#1c0c28', '#220e30', '#281038', '#2e1240', '#341448', '#3a1650'], sun: [90, 40, 12, '#c8b8d8', '#8a7a9a'] });
THEMES.sakura = Object.assign({}, THEMES.forest, { top: '#7ab04a', hi: '#f6b3c8', plat: '#8a4a3a', parts: 'petals',
  sky: ['#2a2040', '#3a2a50', '#5a3a62', '#7a4a6a', '#9a5a72', '#c0707a', '#e08a82', '#f0a890', '#f8c8a8'], sun: [280, 90, 20, '#fff0e0', '#ffd0c0'],
  far: ['#5a3a5a', '#7a4a6a', '#f0d0e0'], mid: '#3a2238' });
THEMES.lake = Object.assign({}, THEMES.coast, { body: '#4a5a4a', body2: '#425242', top: '#6a9a5a', hi: '#9ac87a', plat: '#7a5a34', parts: 'leaves',
  sky: ['#1a2a4a', '#22345a', '#2a3e66', '#344a72', '#3e567c', '#4a6486', '#587490', '#688498', '#7a92a0'], sun: [300, 44, 12, '#f8f0ff', '#d8d8f0'] });
THEMES.mist = Object.assign({}, THEMES.forest, { bg: 'forest', body: '#34302e', body2: '#2e2a28', top: '#5a7a5a', hi: '#8aa88a', parts: 'dust',
  sky: ['#3a4a4a', '#425252', '#4a5a5a', '#526262', '#5a6a6a', '#627272', '#6a7a7a', '#728282', '#7a8a8a'], sun: null, mid: '#2a3434' });
THEMES.ice = Object.assign({}, THEMES.mountain, { body: '#3a4a6a', body2: '#34425e', top: '#c8e8ff', hi: '#ffffff', plat: '#8ab8d8', trim: '#5a7a9a', parts: 'snow',
  sky: ['#04060e', '#060a16', '#0a0e1e', '#0e1426', '#121a2e', '#162036', '#1a263e', '#1e2c46', '#22324e'], sun: [90, 50, 14, '#c8e8ff', '#8ab8d8'],
  far: ['#1a2a44', '#24385a', '#a8c8e8'], mid: '#101a2c' });
THEMES.ash = Object.assign({}, THEMES.hell, { bg: 'hell', body: '#3a3434', body2: '#342e2e', top: '#6a6262', hi: '#9a8a8a', parts: 'dust',
  sky: ['#0a0808', '#100c0c', '#161010', '#1c1414', '#221818', '#2a1c1a', '#32201c', '#3a241e', '#422820'] });
THEMES.tomb = Object.assign({}, THEMES.cave, { bg: 'cave', body: '#423a34', body2: '#3a332d', top: '#7a6e5e', hi: '#a09078', plat: '#7a6448', trim: '#4a3a2a', parts: 'dust',
  sky: ['#100c0a', '#14100c', '#18130e', '#1c1610', '#201912', '#241c14', '#281f16', '#2c2218', '#30251a'] });
const themeOf = () => THEMES[LEVEL.theme] || THEMES.forest;

function buildRoomArt() {
  const T = themeOf(), L = LEVEL, R = rng(L.cols * 31 + L.rows * 7 + L.name.length), th = T.bg || L.theme;
  // ---- Hintergrund: Himmel, ferne und nahe Ebene ----
  BG.sky = buildSky(T.sky, T.sun);
  if (T.starry) { const x = BG.sky.getContext('2d'); for (let i = 0; i < 90; i++) { x.fillStyle = R() < 0.2 ? '#ffe8a0' : '#e8ecff'; x.fillRect((R() * VW) | 0, (R() * 170) | 0, 1, 1); } }
  const wFar = Math.ceil(VW + (L.w - VW) * 0.15) + 8, wMid = Math.ceil(VW + (L.w - VW) * 0.4) + 8;
  BG.far = makeLayer(wFar, VH, (c, w) => {
    if (th === 'heaven' || th === 'storm') {                 // Wolkenbänke
      for (let x = -20; x < w; x += 26 + ((R() * 20) | 0)) {
        const y = 120 + R() * 50, s = 18 + R() * 26;
        c.fillStyle = T.far[0]; c.fillRect(x, y, s * 2, VH - y);
        c.fillStyle = T.far[1]; c.fillRect(x + 4, y - s * 0.4, s * 1.4, s * 0.6); c.fillRect(x + s * 0.5, y - s * 0.8, s * 0.8, s * 0.6);
      }
    } else if (th === 'sea') {                                // ferne Inseln und Meer
      for (let x = 0; x < w; x += 2) { const h = Math.max(0, 26 * Math.sin(x * 0.011) + 10 * Math.sin(x * 0.03)); if (h > 2) { c.fillStyle = T.far[2]; c.fillRect(x, 150 - h, 2, h); } }
      c.fillStyle = T.far[0]; c.fillRect(0, 150, w, VH - 150);
      c.fillStyle = T.far[1]; for (let y = 154; y < VH; y += 7) for (let x = (y * 7) % 23; x < w; x += 23 + (y % 5)) c.fillRect(x, y, 8, 1);
    } else if (th === 'hell') {                               // schwarze Felsnadeln
      for (let x = 0; x < w; x += 4) {
        const h = 50 + Math.abs(Math.sin(x * 0.021)) * 60 + Math.sin(x * 0.09) * 8;
        const top = Math.round(190 - h);
        c.fillStyle = T.far[0]; c.fillRect(x, top, 4, VH - top);
      }
    } else if (th === 'palace' || th === 'cave') {
      for (let x = 0; x < w; x += th === 'palace' ? 48 : 22) {
        if (th === 'palace') {                                // Gitterfenster
          c.fillStyle = T.far[0]; c.fillRect(x + 8, 40, 30, 70);
          c.fillStyle = T.far[1]; for (let k = 0; k < 4; k++) { c.fillRect(x + 10 + k * 7, 42, 2, 66); c.fillRect(x + 10, 46 + k * 16, 26, 2); }
        } else { const h = 20 + R() * 50; c.fillStyle = T.far[1]; c.fillRect(x, 0, 10, h); c.fillRect(x + 3, h, 4, 8); }
      }
    } else {
      const M = buildMountains(T.far[0], T.far[1], T.far[2] || null);
      c.drawImage(M, 0, 0);
    }
  });
  BG.mid = makeLayer(wMid, VH, (c, w) => {
    for (let x = 0; x < w; x += 2) {
      const h = 22 + Math.sin(x * 0.019) * 8 + Math.sin(x * 0.051 + 2) * 5;
      if (th === 'forest') { if (x % 14 === 0) { c.fillStyle = T.mid; c.fillRect(x, 0, 3, VH); for (let y = 10; y < VH; y += 22) c.fillRect(x - 1, y, 5, 2); } continue; }
      if (th === 'heaven') { if (x % 160 === 40) drawPagoda(c, x, 176, '#e8b43a', '#c8372d', '#fff6c0'); continue; }
      if (th === 'palace') { if (x % 64 === 0) { vbox(c, x, 0, 10, VH, '#3a1014', 0); c.fillStyle = '#c9a24a'; c.fillRect(x, 30, 10, 2); } continue; }
      if (th === 'cave' || th === 'storm' || th === 'sea') continue;
      const top = Math.round(196 - h);
      c.fillStyle = T.mid; c.fillRect(x, top, 2, VH - top);
    }
    if (th === 'hell') {                                     // ferne Lavaglut
      c.fillStyle = 'rgba(255,90,30,0.25)'; c.fillRect(0, 178, w, 8);
      c.fillStyle = 'rgba(255,140,40,0.18)'; c.fillRect(0, 186, w, 30);
    }
    if (th === 'mountain') for (let x = 10; x < w; x += 34 + ((R() * 30) | 0)) drawPine(c, x, 190, '#1e1430', null);
    if (th === 'sea') for (let x = 30; x < w; x += 90 + ((R() * 60) | 0)) { vbox(c, x, 168, 18, 48, '#2a4a68', 2); vbox(c, x + 22, 176, 12, 40, '#2a4a68', 2); c.fillStyle = '#e8e0d0'; c.fillRect(x + 6, 172, 22, 1); }
    if (th === 'rice') for (let y = 170; y < VH; y += 9) { c.fillStyle = y % 2 ? '#5a7a4a' : '#6a8a50'; c.fillRect(0, y, w, 3); c.fillStyle = 'rgba(255,220,160,0.25)'; c.fillRect(0, y + 3, w, 1); }
  });
  // ---- Weltebene: Deko hinten, dann Kacheln ----
  BG.world = makeLayer(L.w, L.h, c => {
    const isSolid = (cc, rr) => tileAt(cc, rr, false) === 1;
    // Wände hinter dem Spielfeld (Innenräume)
    if (T.indoor) { c.globalAlpha = 0.45; c.fillStyle = mixHex(T.body2, -0.35); c.fillRect(0, 0, L.w, L.h); c.globalAlpha = 1; }
    // automatische Deko auf Böden
    for (let r = 1; r < L.rows; r++) for (let cc = 0; cc < L.cols; cc++) {
      if (!isSolid(cc, r) || isSolid(cc, r - 1) || tileAt(cc, r - 1, false) !== 0) continue;
      const x = cc * TILE, gy = r * TILE, v = R();
      if (th === 'forest') { if (v < 0.22) drawBamboo(c, x + 8, gy, 40 + R() * 70, R); else if (v < 0.4) { c.fillStyle = '#5f9a44'; c.fillRect(x + 4, gy - 5, 1, 5); c.fillRect(x + 9, gy - 7, 1, 7); } }
      else if (th === 'mountain') { if (v < 0.1) drawPine(c, x + 8, gy, '#2a3a2e', '#e8ecf4'); else if (v < 0.2) vbox(c, x + 3, gy - 6, 10, 6, '#5a5262', 2); }
      else if (th === 'heaven') { if (v < 0.12) { c.fillStyle = '#ffffff'; c.fillRect(x, gy - 6, 14, 6); c.fillRect(x + 3, gy - 9, 8, 3); } }
      else if (th === 'cave') { if (v < 0.15) drawCrystal(c, x + 8, gy, R() < 0.5 ? '#7af0ff' : '#c08aff'); }
      else if (th === 'hell') { if (v < 0.1) drawBones(c, x + 8, gy); else if (v < 0.16) { c.fillStyle = '#3a1418'; c.fillRect(x + 6, gy - 9, 2, 9); } }
      else if (th === 'storm') { if (v < 0.12) vbox(c, x + 2, gy - 8, 11, 8, '#5a5a78', 2); }
      else if (th === 'rice') { if (v < 0.55) { c.fillStyle = v < 0.3 ? '#9ac850' : '#d8c060'; c.fillRect(x + 3, gy - 6, 1, 6); c.fillRect(x + 7, gy - 8, 1, 8); c.fillRect(x + 11, gy - 5, 1, 5); c.fillRect(x + 6, gy - 9, 3, 1); } }
      else if (th === 'sakura') { if (v < 0.1) drawSakura(c, x + 8, gy, R, 0.7); else if (v < 0.3) { c.fillStyle = '#f6b3c8'; c.fillRect(x + 5, gy - 1, 2, 1); c.fillRect(x + 10, gy - 1, 1, 1); } }
      else if (th === 'sea') { if (v < 0.08) { c.fillStyle = '#f0d0c0'; c.fillRect(x + 6, gy - 2, 3, 2); } else if (v < 0.16) { c.fillStyle = '#5a8a4a'; c.fillRect(x + 4, gy - 7, 1, 7); c.fillRect(x + 6, gy - 5, 1, 5); } }
    }
    // Tropfsteine unter Decken
    if (th === 'cave' || th === 'hell') {
      for (let r = 0; r < L.rows - 1; r++) for (let cc = 0; cc < L.cols; cc++) {
        if (isSolid(cc, r) && tileAt(cc, r + 1, false) === 0 && R() < 0.3) {
          const h = 4 + R() * 12, x = cc * TILE + 4 + R() * 8;
          c.fillStyle = T.body; c.fillRect(x, (r + 1) * TILE, 3, h); c.fillRect(x + 1, (r + 1) * TILE + h, 1, 3);
        }
      }
    }
    // Raum-Deko
    for (const d of L.room.deco || []) drawDeco(c, d, T);
    // Kacheln
    for (let r = 0; r < L.rows; r++) for (let cc = 0; cc < L.cols; cc++) {
      const t = L.grid[r * L.cols + cc], x = cc * TILE, y = r * TILE;
      if (t === 1) drawSolidTile(c, x, y, cc, r, T, R, isSolid);
      else if (t === 2) drawPlatTile(c, x, y, T, cc, r);
      else if (t === 3) drawHazTile(c, x, y, T, R);
    }
  });
  PETALS.length = 0;
  for (let i = 0; i < 30; i++) PETALS.push({ x: Math.random() * VW, y: Math.random() * VH, s: 0.3 + Math.random() * 0.6, p: Math.random() * 6 });
  SMOKE.length = 0;
}

function drawSolidTile(c, x, y, cc, r, T, R, isSolid) {
  c.fillStyle = (cc + r) % 2 ? T.body : T.body2; c.fillRect(x, y, TILE, TILE);
  // Steinfugen
  c.fillStyle = mixHex(T.body, -0.25);
  c.fillRect(x, y + (r % 2 ? 7 : 15), TILE, 1); c.fillRect(x + (r % 2 ? 4 : 11), y, 1, 8);
  if (R() < 0.5) { c.fillStyle = mixHex(T.body, 0.12); c.fillRect(x + ((R() * 13) | 0), y + ((R() * 13) | 0), 2, 1); }
  const airAbove = !isSolid(cc, r - 1), airBelow = !isSolid(cc, r + 1), airL = !isSolid(cc - 1, r), airR = !isSolid(cc + 1, r);
  if (airL) { c.fillStyle = mixHex(T.body, 0.15); c.fillRect(x, y, 1, TILE); }
  if (airR) { c.fillStyle = mixHex(T.body, -0.35); c.fillRect(x + TILE - 2, y, 2, TILE); }
  if (airBelow) { c.fillStyle = mixHex(T.body, -0.4); c.fillRect(x, y + TILE - 2, TILE, 2); }
  if (airAbove) {
    if (T.cloud) {                                         // Wolkenkante
      c.fillStyle = T.top; c.fillRect(x, y - 2, TILE, 6); c.fillRect(x + 2, y - 4, 5, 2); c.fillRect(x + 9, y - 3, 5, 1);
      c.fillStyle = T.hi; c.fillRect(x, y + 4, TILE, 1);
    } else {
      c.fillStyle = T.top; c.fillRect(x, y, TILE, 4);
      c.fillStyle = T.hi; c.fillRect(x, y, TILE, 1);
      c.fillStyle = mixHex(T.top, -0.25); c.fillRect(x + ((R() * 12) | 0), y + 4, 3, 1);
      if (LEVEL.theme === 'forest' && R() < 0.5) { c.fillStyle = T.hi; c.fillRect(x + ((R() * 14) | 0), y - 2, 1, 2); }
    }
  }
}
function drawPlatTile(c, x, y, T, cc, r) {
  const L = LEVEL, isP = k => tileAt(k, r, false) === 2;
  if (T.cloud) {                                            // Wolke
    c.fillStyle = T.trim; c.fillRect(x, y + 2, TILE, 4);
    c.fillStyle = T.plat; c.fillRect(x, y, TILE, 4); c.fillRect(x + 3, y - 2, 7, 2);
    if (!isP(cc - 1)) { c.fillStyle = T.plat; c.fillRect(x - 2, y + 1, 2, 3); }
    if (!isP(cc + 1)) { c.fillStyle = T.plat; c.fillRect(x + TILE, y + 1, 2, 3); }
    return;
  }
  vbox(c, x, y, TILE, 5, T.plat, 1);
  c.fillStyle = T.trim; c.fillRect(x, y + 4, TILE, 1);
  if ((T.bg || LEVEL.theme) === 'hell') { c.fillStyle = '#8a7a6a'; c.fillRect(x + 3, y + 1, 1, 2); c.fillRect(x + 10, y + 2, 2, 1); }   // Knochenbrücke
  // Stützen an den Enden
  if (!isP(cc - 1) && !T.indoor) vbox(c, x + 2, y + 5, 2, 6, mixHex(T.plat, -0.3), 0);
  if (!isP(cc + 1) && !T.indoor) vbox(c, x + TILE - 4, y + 5, 2, 6, mixHex(T.plat, -0.3), 0);
  if (L.theme === 'forest' && cc % 3 === 0) { c.fillStyle = '#5f9a44'; c.fillRect(x + 5, y + 5, 1, 3); }
}
function drawHazTile(c, x, y, T, R) {
  if (T.haz === 'thorns' || T.haz === 'spikes') {
    const col = T.haz === 'thorns' ? '#4a1e2e' : '#8a8494', tip = T.haz === 'thorns' ? '#c8372d' : '#d8d4e0';
    c.fillStyle = mixHex(col, -0.3); c.fillRect(x, y + 12, TILE, 4);
    for (let k = 0; k < 4; k++) {
      const sx = x + k * 4 + 1;
      c.fillStyle = col; c.fillRect(sx, y + 6, 2, 6); c.fillRect(sx + 0.5, y + 3, 1, 3);
      c.fillStyle = tip; c.fillRect(sx, y + 2, 1, 1);
    }
  } else if (T.haz === 'lava' || T.haz === 'water') {
    c.fillStyle = T.liq[0]; c.fillRect(x, y + 3, TILE, TILE - 3);
    c.fillStyle = T.liq[1]; c.fillRect(x, y + 5, TILE, 3);
  } else if (T.haz === 'void') {
    for (let k = 0; k < 4; k++) { c.fillStyle = `rgba(255,255,255,${0.25 - k * 0.05})`; c.fillRect(x, y + k * 4, TILE, 4); }
  } else if (T.haz === 'lightning') {
    c.fillStyle = '#2a2a48'; c.fillRect(x, y + 10, TILE, 6);
    c.fillStyle = '#5a5a8a'; c.fillRect(x + 2, y + 8, 3, 2); c.fillRect(x + 10, y + 9, 3, 1);
  }
}
// Bewegte Gefahren (Lava, Blitze) jeden Frame darüber
function drawHazardsLive(ctx) {
  if (!LEVEL.grid) return;
  const T = themeOf(); if (T.haz !== 'lava' && T.haz !== 'water' && T.haz !== 'lightning') return;
  const L = LEVEL, c0 = Math.max(0, Math.floor(G.cam.x / TILE) - 1), c1 = Math.min(L.cols - 1, Math.floor((G.cam.x + VW) / TILE) + 1);
  const r0 = Math.max(0, Math.floor(G.cam.y / TILE) - 1), r1 = Math.min(L.rows - 1, Math.floor((G.cam.y + VH) / TILE) + 1);
  for (let r = r0; r <= r1; r++) for (let cc = c0; cc <= c1; cc++) {
    if (L.grid[r * L.cols + cc] !== 3) continue;
    const x = cc * TILE, y = r * TILE, t = G.frame;
    if (T.haz === 'lava' || T.haz === 'water') {
      const w = Math.sin(t * 0.08 + cc * 0.9) * 1.5;
      ctx.fillStyle = T.liq[2]; ctx.fillRect(x, y + 2 + w, TILE, 3);
      ctx.fillStyle = T.liq[3]; ctx.fillRect(x + ((t * 0.3 + cc * 5) % TILE), y + 3 + w, 3, 1);
      if (T.haz === 'water') continue;
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255,90,30,0.10)'; ctx.fillRect(x - 4, y - 18, TILE + 8, 22);
      ctx.globalCompositeOperation = 'source-over';
      if ((t + cc * 13) % 90 === 0) FX.burst(x + 8, y + 2, [T.liq[3], T.liq[2]], 3, 1.2, 1, 20);
    } else if ((t + cc * 7) % 50 < 6) {                       // Blitz zuckt
      ctx.fillStyle = '#fff6a0';
      let px = x + 8;
      for (let k = 0; k < 4; k++) { const nx = px + ((k % 2) ? 3 : -3); ctx.fillRect(Math.min(px, nx), y + 14 - k * 4, Math.abs(nx - px) + 1, 1); ctx.fillRect(nx, y + 10 - k * 4, 1, 4); px = nx; }
    }
  }
}

// ---------- Deko-Bausteine ----------
function drawBamboo(c, x, gy, h, R) {
  const col = R() < 0.5 ? '#3f7a3a' : '#4f8a42';
  c.fillStyle = col; c.fillRect(x - 1, gy - h, 3, h);
  c.fillStyle = mixHex(col, 0.3); for (let y = gy - 10; y > gy - h; y -= 12) c.fillRect(x - 1, y, 3, 1);
  c.fillStyle = '#6fb04f'; c.fillRect(x + 2, gy - h + 6, 5, 2); c.fillRect(x - 6, gy - h + 14, 5, 2);
}
function drawPine(c, x, gy, col, snow) {
  vbox(c, x - 1, gy - 8, 3, 8, '#3a2418', 0);
  for (let i = 0; i < 4; i++) {
    const w = 18 - i * 4, y = gy - 10 - i * 7;
    c.fillStyle = col; c.fillRect(x - w / 2, y, w, 7);
    if (snow) { c.fillStyle = snow; c.fillRect(x - w / 2 + 2, y, w - 4, 1); }
  }
}
function drawCrystal(c, x, gy, col) {
  vbox(c, x - 2, gy - 10, 4, 10, col, 1); vbox(c, x + 2, gy - 6, 3, 6, mixHex(col, -0.2), 1); vbox(c, x - 5, gy - 5, 3, 5, mixHex(col, 0.2), 1);
}
function drawBones(c, x, gy) {
  c.fillStyle = '#d8c8a8'; c.fillRect(x - 6, gy - 2, 12, 2); c.fillRect(x - 7, gy - 3, 2, 2); c.fillRect(x + 5, gy - 3, 2, 2);
  vbox(c, x - 3, gy - 7, 6, 5, '#e8dcc0', 1);
  c.fillStyle = '#1a1010'; c.fillRect(x - 2, gy - 6, 1, 1); c.fillRect(x + 1, gy - 6, 1, 1);
}
function drawDeco(c, d, T) {
  const [type, cc, r] = d, x = cc * TILE + 8, gy = r * TILE;
  switch (type) {
    case 'lantern': drawLantern(c, x, gy); break;
    case 'torii': drawTorii(c, x, gy, d[3] || 60, d[4] || '#c8372d', '#2a1a22'); break;
    case 'lamp':
      vbox(c, x - 1, gy - 26, 2, 26, '#c9a24a', 0); vbox(c, x - 4, gy - 32, 8, 7, '#ffd36b', 1);
      c.fillStyle = '#fff6c0'; c.fillRect(x - 2, gy - 30, 4, 3); break;
    case 'ghostlamp':
      vbox(c, x - 1, gy - 22, 2, 22, '#3a2a3a', 0); vbox(c, x - 4, gy - 28, 8, 7, '#3a5a6a', 1);
      c.fillStyle = '#7af0ff'; c.fillRect(x - 2, gy - 26, 4, 3); break;
    case 'bones': drawBones(c, x - 6, gy); drawBones(c, x + 5, gy); break;
    case 'drum':                                            // Raijins Trommeln
      vbox(c, x - 8, gy - 14, 16, 14, '#8a2a24', 2); c.fillStyle = '#e8dcc0'; c.fillRect(x - 6, gy - 12, 12, 10);
      c.fillStyle = '#c9a24a'; c.fillRect(x - 2, gy - 8, 4, 2); break;
    case 'sign':
      vbox(c, x - 1, gy - 18, 2, 18, '#5a3a24', 0); vbox(c, x - 10, gy - 22, 20, 8, '#8a6038', 1);
      c.fillStyle = '#2a1a14'; c.fillRect(x - 7, gy - 19, 14, 1); c.fillRect(x - 6, gy - 17, 10, 1); break;
    case 'fox':                                             // Inari-Fuchsstatue
      vbox(c, x - 6, gy - 4, 12, 4, '#8d8a86', 1); vbox(c, x - 4, gy - 14, 8, 10, '#f0ece4', 1); vbox(c, x - 3, gy - 19, 6, 5, '#f0ece4', 1);
      c.fillStyle = '#f0ece4'; c.fillRect(x - 3, gy - 21, 1, 2); c.fillRect(x + 2, gy - 21, 1, 2);
      c.fillStyle = '#c8372d'; c.fillRect(x - 4, gy - 13, 8, 2); break;
    case 'scarecrow':
      vbox(c, x - 1, gy - 26, 2, 26, '#6b4a2e', 0); vbox(c, x - 10, gy - 20, 20, 2, '#6b4a2e', 0);
      vbox(c, x - 5, gy - 20, 10, 10, '#a08a5a', 1); vbox(c, x - 8, gy - 30, 16, 4, '#c9a860', 1); vbox(c, x - 3, gy - 27, 6, 6, '#d8c8a8', 1); break;
    case 'rope':                                            // Shimenawa zwischen den Felsen
      c.fillStyle = '#e8d8a8'; for (let k = 0; k < 7; k++) c.fillRect(x + k * 6, gy + 6 + Math.round(Math.sin(k / 6 * Math.PI) * 4), 6, 2);
      c.fillStyle = '#ffffff'; for (let k = 1; k < 7; k += 2) c.fillRect(x + k * 6 + 2, gy + 9 + Math.round(Math.sin(k / 6 * Math.PI) * 4), 2, 5); break;
    case 'peach': {                                         // Pfirsichbaum der Xiwangmu
      vbox(c, x - 2, gy - 34, 5, 34, '#6a4430', 2); vbox(c, x - 12, gy - 32, 12, 3, '#6a4430', 1);
      const R2 = rng(cc * 13 + r);
      for (let i = 0; i < 40; i++) { const a = R2() * 6.28, rr = Math.sqrt(R2()); vbox(c, x + Math.cos(a) * 24 * rr - 2, gy - 44 + Math.sin(a) * 12 * rr, 5, 4, R2() < 0.5 ? '#f6c8d8' : '#ffffff', 1); }
      for (let i = 0; i < 6; i++) { c.fillStyle = '#ff9a6a'; c.fillRect(x - 16 + ((R2() * 32) | 0), gy - 44 + ((R2() * 18) | 0), 3, 3); }
      break;
    }
    case 'throne': {
      const gold = '#c9a24a', red = T.haz === 'lava' ? '#5a1010' : '#8a2a24';
      vbox(c, x - 16, gy - 10, 32, 10, red, 2); vbox(c, x - 14, gy - 36, 28, 26, red, 2);
      c.fillStyle = gold; c.fillRect(x - 14, gy - 36, 28, 2); c.fillRect(x - 16, gy - 10, 32, 1);
      vbox(c, x - 18, gy - 40, 6, 30, gold, 1); vbox(c, x + 12, gy - 40, 6, 30, gold, 1);
      break;
    }
  }
}
