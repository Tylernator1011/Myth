'use strict';
// ============================================================
//  Große Gebiete aus Bauplänen
//  Jedes Gebiet wird aus einem festen Seed gebaut (sieht also immer gleich aus):
//  Stockwerke (je 14 Kacheln hoch), Kletterwege zwischen den Stockwerken,
//  Stufen, Säulen, Gruben mit Gefahren, schwebende Plattformen, hängende Felsen, Gegner.
// ============================================================

const ENEMY_POOLS = {
  mensch: { walk: ['kappa', 'gaki', 'gaki', 'oni', 'kappa'], fly: ['raiju'] },
  himmel: { walk: ['tianbing', 'tianbing', 'oni', 'tianbing'], fly: ['raiju'] },
  unterwelt: { walk: ['gaki', 'gozu', 'mezu', 'oni', 'gaki'], fly: ['onibi'] },
  affen: { walk: ['affe', 'affe', 'affenkrieger', 'affe'], fly: [] },                 // Blumenfruchtberg
  geist: { walk: ['affe', 'kappa', 'affenkrieger', 'gaki'], fly: ['raiju'] },         // Weg zu Subhuti
};
const DECO_POOLS = {
  sakura: [['torii', 54, '#d8402a'], ['lantern']], lake: [['lantern'], ['torii', 50, '#c8372d']], mist: [['lantern'], ['fox']],
  mountain: [['lantern']], coast: [['lantern'], ['torii', 48, '#d8402a']], stars: [['lamp'], ['torii', 50, '#e8b43a']],
  palace: [['lamp']], heaven: [['lamp'], ['peach']], storm: [['drum']], ash: [['bones'], ['ghostlamp']],
  hell: [['bones'], ['ghostlamp']], ice: [['ghostlamp'], ['bones']], tomb: [['ghostlamp'], ['bones']], forest: [['lantern']],
};

// Baupläne: map = [x, y, Breite, Höhe] in Kartenfeldern (1 Feld = 24 x 14 Kacheln)
const AREA_PLANS = {
  // ---------- Menschenwelt ----------
  kirschhuegel: { name: 'Kirschhügel', realm: 'mensch', theme: 'sakura', map: [-5, -2, 3, 2], seed: 11,
    exits: [{ s: 'L', a: 23, b: 25, to: 'fuchswald' }, { s: 'R', a: 23, b: 25, to: 'bambus' }, { s: 'U', a: 24, b: 27, to: 'kranichsee' }] },
  kranichsee: { name: 'Kranichsee', realm: 'mensch', theme: 'lake', map: [-5, -4, 4, 2], seed: 12, shrine: true,
    exits: [{ s: 'D', a: 24, b: 27, to: 'kirschhuegel' }, { s: 'R', a: 23, b: 25, to: 'nebelwald' }] },
  nebelwald: { name: 'Nebelwald', realm: 'mensch', theme: 'mist', map: [-1, -3, 4, 2], seed: 13, relic: 'wandel',
    exits: [{ s: 'L', a: 9, b: 11, to: 'kranichsee' }, { s: 'R', a: 9, b: 11, to: 'kranichpass' }, { s: 'D', a: 16, b: 19, to: 'bambus' }] },
  kranichpass: { name: 'Kranichpass', realm: 'mensch', theme: 'mountain', map: [3, -3, 4, 1], seed: 14,
    exits: [{ s: 'L', a: 9, b: 11, to: 'nebelwald' }, { s: 'R', a: 9, b: 11, to: 'gipfel' }] },
  perlenbucht: { name: 'Perlenbucht', realm: 'mensch', theme: 'coast', map: [15, 0, 4, 1], seed: 15,
    exits: [{ s: 'L', a: 6, b: 8, to: 'kueste' }, { s: 'R', a: 9, b: 11, to: 'sturmklippen' }] },
  sturmklippen: { name: 'Sturmklippen', realm: 'mensch', theme: 'coast', map: [19, -2, 2, 3], seed: 16, shrine: true,
    exits: [{ s: 'L', a: 37, b: 39, to: 'perlenbucht' }, { s: 'R', a: 37, b: 39, to: 'affenfuss' }] },
  // ---------- Himmel ----------
  mondtempel: { name: 'Mondtempel', realm: 'himmel', theme: 'stars', map: [-3, -7, 4, 1], seed: 21,
    exits: [{ s: 'R', a: 9, b: 11, to: 'sternenbruecke' }, { s: 'L', a: 9, b: 11, to: 'drachenturm' }] },
  drachenturm: { name: 'Drachenturm', realm: 'himmel', theme: 'stars', map: [-5, -9, 2, 3], seed: 22,
    exits: [{ s: 'R', a: 37, b: 39, to: 'mondtempel' }, { s: 'R', a: 9, b: 11, to: 'sonnenpalast' }, { s: 'U', a: 4, b: 7, to: 'himmelsthron' }] },
  himmelsthron: { name: 'Thron des Jadekaisers', realm: 'himmel', theme: 'palace', map: [-5, -10, 6, 1], seed: 23, shrine: true,
    exits: [{ s: 'D', a: 4, b: 7, to: 'drachenturm' }] },
  sonnenpalast: { name: 'Sonnenpalast', realm: 'himmel', theme: 'palace', map: [-3, -9, 10, 1], seed: 24,
    exits: [{ s: 'L', a: 9, b: 11, to: 'drachenturm' }, { s: 'R', a: 9, b: 11, to: 'jadeterrassen' }] },
  jadeterrassen: { name: 'Jadeterrassen', realm: 'himmel', theme: 'heaven', map: [7, -9, 3, 2], seed: 25,
    exits: [{ s: 'L', a: 9, b: 11, to: 'sonnenpalast' }, { s: 'D', a: 40, b: 43, to: 'himmelsgarten' }] },
  wolkenschlucht: { name: 'Wolkenschlucht', realm: 'himmel', theme: 'storm', map: [11, -5, 4, 2], seed: 26,
    exits: [{ s: 'L', a: 23, b: 25, to: 'donnergipfel' }, { s: 'U', a: 60, b: 63, to: 'raijinsfeste' }] },
  raijinsfeste: { name: 'Raijins Feste', realm: 'himmel', theme: 'storm', map: [11, -7, 4, 2], seed: 27, shrine: true,
    exits: [{ s: 'D', a: 60, b: 63, to: 'wolkenschlucht' }] },
  // ---------- Unterwelt ----------
  aschefeld: { name: 'Aschefeld', realm: 'unterwelt', theme: 'ash', map: [9, 4, 4, 1], seed: 31,
    exits: [{ s: 'L', a: 9, b: 11, to: 'enma' }, { s: 'R', a: 9, b: 11, to: 'kettenschlucht' }] },
  kettenschlucht: { name: 'Kettenschlucht', realm: 'unterwelt', theme: 'hell', map: [13, 3, 2, 3], seed: 32,
    exits: [{ s: 'L', a: 23, b: 25, to: 'aschefeld' }, { s: 'D', a: 4, b: 7, to: 'eishoelle' }] },
  eishoelle: { name: 'Eishölle Guren', realm: 'unterwelt', theme: 'ice', map: [11, 6, 5, 1], seed: 33, shrine: true,
    exits: [{ s: 'U', a: 52, b: 55, to: 'kettenschlucht' }] },
  wurmgruben: { name: 'Wurmgruben', realm: 'unterwelt', theme: 'tomb', map: [-3, 6, 4, 1], seed: 34,
    exits: [{ s: 'R', a: 9, b: 11, to: 'nadelberg' }, { s: 'L', a: 9, b: 11, to: 'ahnengruft' }] },
  ahnengruft: { name: 'Ahnengruft', realm: 'unterwelt', theme: 'tomb', map: [-7, 5, 4, 2], seed: 35, shrine: true,
    exits: [{ s: 'R', a: 23, b: 25, to: 'wurmgruben' }] },
};

function genArea(S) {
  const n = S.map[3], cols = S.map[2] * 24, rows = n * 14;
  const R = rng(S.seed * 7919 + 13);
  const g = new Uint8Array(cols * rows);
  const inb = (c, r) => c >= 0 && r >= 0 && c < cols && r < rows;
  const set = (c, r, v) => { if (inb(c, r)) g[r * cols + c] = v; };
  const get = (c, r) => inb(c, r) ? g[r * cols + c] : 1;
  const fill = (c, r, w, h, v) => { for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) set(x, y, v); };
  const T = THEMES[S.theme] || THEMES.forest, indoor = !!T.indoor, style = T.bg || S.theme;
  const floorRow = k => 14 * k + 12;
  const reserved = Array.from({ length: n }, () => new Uint8Array(cols));
  const res = (k, a, b) => { for (let c = Math.max(0, a); c <= Math.min(cols - 1, b); c++) reserved[k][c] = 1; };
  const free = (k, a, b) => { for (let c = a; c <= b; c++) if (c < 0 || c >= cols || reserved[k][c]) return false; return true; };
  const ri = (a, b) => a + Math.floor(R() * (b - a + 1));

  // 1) Böden der Stockwerke (unten 2 Reihen dick), Decke bei Innenräumen
  for (let k = 0; k < n; k++) fill(0, floorRow(k), cols, k === n - 1 ? 2 : 1, 1);
  if (indoor) fill(0, 0, cols, 2, 1);

  // 2) Durchgänge
  for (const e of S.exits) {
    if (e.s === 'L' || e.s === 'R') {
      const lr = e.b + 1, k = Math.max(0, Math.ceil((lr - 12) / 14)), f = floorRow(k), x0 = e.s === 'L' ? 0 : cols - 6;
      if (lr < f) fill(x0, lr, 6, f - lr, 1);                       // Absatz auf Höhe des Durchgangs
      fill(x0, e.a, 6, e.b - e.a + 1, 0);
      res(k, x0 - 4, x0 + 10);
    } else if (e.s === 'D') {
      const f = floorRow(n - 1);
      fill(e.a, f, e.b - e.a + 1, 2, 0);                              // Loch im Boden
      fill(e.a - 1, f - 4, e.b - e.a + 3, 1, 2);                      // Landeplattform für Ankömmlinge von unten
      res(n - 1, e.a - 5, e.b + 5);
    } else {
      if (indoor) fill(e.a, 0, e.b - e.a + 1, 2, 0);
      fill(e.a - 1, 5, e.b - e.a + 3, 1, 2);
      const o = e.a + 5 + 5 < cols - 2 ? e.a + 5 : e.a - 7;
      fill(o, 9, 5, 1, 2);
      res(0, Math.min(e.a, o) - 3, Math.max(e.b, o + 5) + 3);
    }
  }

  // 3) Kletterwege zwischen den Stockwerken: Einbahn-Loch im Boden + Zickzack darunter
  for (let k = 0; k < n - 1; k++) {
    const f = floorRow(k), cnt = cols >= 72 ? 2 : 1;
    for (let i = 0; i < cnt; i++) {
      const lo = Math.floor(cols * i / cnt) + 6, hi = Math.floor(cols * (i + 1) / cnt) - 16;
      let h = -1;
      for (let t = 0; t < 60 && h < 0; t++) { const c = ri(lo, Math.max(lo, hi)); if (free(k, c - 2, c + 6) && free(k + 1, c - 3, c + 10)) h = c; }
      if (h < 0) for (let c = 6; c < cols - 16; c++) if (free(k, c - 2, c + 6) && free(k + 1, c - 3, c + 10)) { h = c; break; }
      if (h < 0) continue;
      fill(h, f, 5, 1, 2);
      fill(h - 1, f + 4, 6, 1, 2);
      fill(h + 5, f + 7, 5, 1, 2);
      fill(h - 1, f + 10, 5, 1, 2);
      res(k, h - 2, h + 6); res(k + 1, h - 3, h + 10);
    }
  }

  // 4) Gelände je Stockwerk
  for (let k = 0; k < n; k++) {
    const f = floorRow(k), bottom = k === n - 1;
    let x = 6;
    while (x < cols - 8) {
      const w = ri(4, 7);
      if (!free(k, x - 1, x + w + 1)) { x += 2; continue; }
      const v = R();
      if (v < 0.2) fill(x, f - 2, w + 1, 2, 1);                       // Stufe
      else if (v < 0.3) fill(x, f - 3, 2, 3, 1);                      // Säule
      else if (v < 0.52 && S.haz !== false) {
        if (bottom) { fill(x, f, w, 2, 0); fill(x, f + 1, w, 1, 3); fill(x + 1, f - 3, Math.max(2, w - 2), 1, 2); }   // Grube mit Gefahr
        else { fill(x, f - 1, Math.min(w, 5), 1, 3); fill(x - 1, f - 4, Math.min(w, 5) + 2, 1, 2); }                    // Dornen + Steg
      }
      else if (v < 0.6 && !bottom) fill(x, f, 3, 1, 0);               // Loch nach unten
      else if (v < 0.82) fill(x, f - 4 - ri(0, 1), w + 1, 1, 2);      // schwebende Plattform
      else if (v < 0.9 && f - 8 > (k ? floorRow(k - 1) + 3 : 3)) { fill(x, f - 4, w, 1, 2); fill(x + 2, f - 8, w, 1, 2); }   // Doppelstufe
      x += w + ri(3, 7);
    }
    // hängende Felsen und Säulen von der Decke
    if (style === 'cave' || style === 'hell' || indoor) {
      const top = k ? floorRow(k - 1) + 1 : (indoor ? 2 : -1);
      if (top >= 0) for (let c = 4; c < cols - 6; c += ri(5, 11)) if (free(k, c, c + 2)) fill(c, top, ri(1, 3), ri(1, 3), 1);
    }
  }

  // 5) Standplätze, Gegner, Deko, Schrein
  const stand = (c, r) => (get(c, r) === 1 || get(c, r) === 2) && get(c, r - 1) === 0 && get(c, r - 2) === 0 && get(c, r - 3) === 0;
  const findStand = (c, k) => { const f = floorRow(k); for (let r = f; r >= Math.max(1, f - 9); r--) if (stand(c, r)) return r; return -1; };
  const nearExit = c => S.exits.some(e => (e.s === 'L' && c < 12) || (e.s === 'R' && c > cols - 13) || ((e.s === 'U' || e.s === 'D') && c > e.a - 8 && c < e.b + 8));
  const ene = [], deco = [], pool = ENEMY_POOLS[S.pool || S.realm], dpool = DECO_POOLS[S.theme] || DECO_POOLS.forest;
  for (let k = 0; k < n; k++) {
    const cnt = Math.max(1, Math.round(cols / 24 * 1.3));
    for (let i = 0; i < cnt; i++) {
      for (let t = 0; t < 12; t++) {
        const c = ri(8, cols - 9);
        if (nearExit(c)) continue;
        if (R() < 0.25 && pool.fly.length) { ene.push([pool.fly[ri(0, pool.fly.length - 1)], c, floorRow(k) - 6]); break; }
        const r = findStand(c, k);
        if (r < 0 || get(c, r - 1) === 3) continue;
        ene.push([pool.walk[ri(0, pool.walk.length - 1)], c, r]); break;
      }
    }
    for (let c = ri(6, 14); c < cols - 8; c += ri(14, 26)) {
      const r = findStand(c, k);
      if (r < 0 || !stand(c - 1, r) || !stand(c + 1, r)) continue;
      const d = dpool[ri(0, dpool.length - 1)];
      deco.push(d[1] ? [d[0], c, r, d[1], d[2]] : [d[0], c, r]);
    }
  }
  let shrine = null;
  if (S.shrine) {
    const k = n - 1, mid = Math.floor(cols / 2);
    for (let d = 0; d < cols / 2 && !shrine; d++) for (const c of [mid + d, mid - d]) {
      const r = findStand(c, k);
      if (r >= 0 && stand(c - 2, r) && stand(c + 2, r) && !nearExit(c)) { shrine = [c, r]; break; }
    }
    if (shrine) for (let i = ene.length - 1; i >= 0; i--) if (Math.abs(ene[i][1] - shrine[0]) < 14 && Math.abs(ene[i][2] - shrine[1]) < 8) ene.splice(i, 1);   // Ruhe am Schrein
  }
  // Geheimnis: Relikt im obersten Stockwerk, möglichst weit weg von den Durchgängen
  let relic = null;
  if (S.relic) {
    for (let c = cols - 14; c > 10 && !relic; c--) {
      const r = findStand(c, 0);
      if (r >= 0 && stand(c - 1, r) && stand(c + 1, r) && get(c, r) !== 3 && !nearExit(c)) relic = [c, r, S.relic];
    }
    if (relic) for (let i = ene.length - 1; i >= 0; i--) if (Math.abs(ene[i][1] - relic[0]) < 6 && Math.abs(ene[i][2] - relic[1]) < 4) ene.splice(i, 1);
  }
  return Object.assign({}, S.extra || {}, { name: S.name, realm: S.realm, theme: S.theme, cols, rows, map: S.map, grid: g, exits: S.exits, ene, deco, shrine, relic, generated: true });
}

for (const id in AREA_PLANS) ROOMS[id] = genArea(AREA_PLANS[id]);
