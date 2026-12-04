'use strict';
// ============================================================
//  Welten: Level-Daten, Hintergründe, Feuer, Physik
//    village = Kapitel 1: das brennende Dorf Kirihara (Tutorial)
//    shrine  = Trainingsarena: Schrein der Dämmerung
// ============================================================

const LEVELS = {
  shrine: {
    name: 'Schrein der Dämmerung', theme: 'shrine', w: 1440, ground: 190,
    plats: [
      { x: 250, y: 142, w: 84 }, { x: 410, y: 108, w: 70 }, { x: 690, y: 142, w: 96 },
      { x: 930, y: 114, w: 80 }, { x: 1140, y: 146, w: 84 },
    ],
    solids: [], fires: [],
    lanterns: [330, 620, 900, 1250],
  },
  village: {
    name: 'Kirihara', theme: 'village', w: 2600, ground: 190,
    plats: [
      { x: 960, y: 146, w: 70 }, { x: 1300, y: 136, w: 84 }, { x: 1860, y: 140, w: 70 },
      { x: 2236, y: 138, w: 64 }, { x: 2446, y: 138, w: 64 },
    ],
    solids: [{ x: 392, w: 36, h: 20, kind: 'cart' }, { x: 540, w: 28, h: 84, kind: 'crates' }],
    houses: [
      { x: 10, w: 92, h: 56, burn: true }, { x: 160, w: 74, h: 50 }, { x: 690, w: 100, h: 58, burn: true },
      { x: 870, w: 80, h: 48, burnt: true }, { x: 1170, w: 104, h: 60, burn: true }, { x: 1440, w: 82, h: 50 },
      { x: 1760, w: 98, h: 58, burn: true }, { x: 1990, w: 74, h: 48, burnt: true },
    ],
    fires: [
      { x: 56, y: -66, s: 1.3 }, { x: 740, y: -68, s: 1.4 }, { x: 1222, y: -70, s: 1.5 }, { x: 1810, y: -68, s: 1.4 },
      { x: 300, y: 0, s: 0.6 }, { x: 620, y: 0, s: 0.5 }, { x: 1110, y: 0, s: 0.6 }, { x: 1560, y: 0, s: 0.5 },
      { x: 2150, y: 0, s: 0.7 }, { x: 2580, y: 0, s: 0.7 },
      { x: 1662, y: 0, s: 1.2, wall: true },
    ],
    fireWall: { x: 1647, w: 30 },
    lanterns: [],
  },
};
let LEVEL = LEVELS.village;
const BG = {};
const PETALS = [];
const SMOKE = [];
let FIRE_LEVEL = 1;          // 1 = Dorf brennt, sinkt nach dem Sieg auf 0

function makeLayer(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  draw(x, w, h);
  return c;
}

// ---------- Bausteine ----------
function drawTorii(c, x, gy, h, red, dark) {
  vbox(c, x - 22, gy - h, 5, h, red, 3);
  vbox(c, x + 17, gy - h, 5, h, red, 3);
  vbox(c, x - 26, gy - h + 10, 52, 4, red, 3);
  vbox(c, x - 2, gy - h + 3, 4, 7, red, 2);
  vbox(c, x - 32, gy - h - 2, 64, 5, red, 3);
  vbox(c, x - 34, gy - h - 6, 68, 4, dark, 3);
  vbox(c, x - 36, gy - h - 8, 4, 3, dark, 2);
  vbox(c, x + 32, gy - h - 8, 4, 3, dark, 2);
}
function drawLantern(c, x, gy) {
  const st = '#8d8a86';
  vbox(c, x - 7, gy - 5, 14, 5, st);
  vbox(c, x - 2, gy - 20, 4, 15, st);
  vbox(c, x - 6, gy - 24, 12, 4, st);
  vbox(c, x - 5, gy - 32, 10, 8, st);
  c.fillStyle = '#ffd36b'; c.fillRect(x - 3, gy - 30, 6, 4);
  vbox(c, x - 8, gy - 36, 16, 4, '#6f6c69');
  vbox(c, x - 2, gy - 39, 4, 3, '#6f6c69');
}
function drawSakura(c, x, gy, R, s = 1, pinks = ['#f6b3c8', '#ee93b0', '#f9cfdc', '#e07a9d']) {
  const trunk = '#5a3424';
  vbox(c, x - 3 * s, gy - 46 * s, 6 * s, 46 * s, trunk, 3);
  vbox(c, x - 14 * s, gy - 44 * s, 12 * s, 3, trunk, 2);
  vbox(c, x + 3 * s, gy - 52 * s, 13 * s, 3, trunk, 2);
  for (let i = 0; i < 70; i++) {
    const a = R() * Math.PI * 2, r = Math.sqrt(R());
    const px_ = x + Math.cos(a) * 34 * s * r, py = gy - 60 * s + Math.sin(a) * 16 * s * r;
    vbox(c, px_ - 3, py - 2, 6, 4, pinks[(R() * pinks.length) | 0], 2);
  }
}
function drawPagoda(c, x, gy, body = '#5b2b45', roof = '#28152f', win = '#ffb86b') {
  vbox(c, x - 22, gy - 8, 44, 8, '#4a3040', 2);
  let y = gy - 8, w = 34;
  for (let i = 0; i < 4; i++) {
    vbox(c, x - w / 2, y - 12, w, 12, body, 2);
    c.fillStyle = win; c.fillRect(x - 3, y - 9, 2, 4); c.fillRect(x + 2, y - 9, 2, 4);
    vbox(c, x - w / 2 - 8, y - 15, w + 16, 3, roof, 2);
    c.fillStyle = roof; c.fillRect(x - w / 2 - 9, y - 17, 2, 2); c.fillRect(x + w / 2 + 7, y - 17, 2, 2);
    y -= 15; w -= 7;
  }
  vbox(c, x - 1, y - 14, 2, 14, '#c9a860', 1);
}
// Bauernhaus (Minka) mit Strohdach; burn = brennt, burnt = schon verkohlt
function drawHouse(c, h, gy, R) {
  const { x, w } = h, H = h.h;
  const wall = h.burnt ? '#3a2a26' : '#7a5638', beam = h.burnt ? '#1e1616' : '#4a3020';
  const thatch = h.burnt ? '#2a2020' : h.burn ? '#7a5a34' : '#9a7a46';
  vbox(c, x, gy - H + 18, w, H - 18, wall, 3);
  for (let bx = x; bx < x + w; bx += 18) vbox(c, bx, gy - H + 18, 3, H - 18, beam, 1);
  vbox(c, x, gy - H + 18, w, 3, beam, 2);
  // Tür + Fenster
  vbox(c, x + w / 2 - 8, gy - 26, 16, 26, h.burnt ? '#0e0a0c' : '#2a1a14', 1);
  c.fillStyle = h.burn ? '#ffb347' : h.burnt ? '#120c0e' : '#ffd88a';
  c.fillRect(x + 8, gy - H + 26, 10, 8); c.fillRect(x + w - 18, gy - H + 26, 10, 8);
  // Strohdach in Stufen
  // verkohltes Dach: oben eingestürzt (keine schwebenden Stücke), Brandlöcher in den Stufen
  const layers = h.burnt ? 3 + Math.floor(R() * 2) : 7;
  for (let i = 0; i < layers; i++) {
    const rw = w + 16 - i * ((w + 16) / 8), ry = gy - H + 16 - i * 4, rx = x + w / 2 - rw / 2;
    vbox(c, rx, ry, rw, 4, i % 2 ? thatch : mixHex(thatch, -0.12), 2);
    if (h.burnt) {
      c.fillStyle = '#120c0e';
      for (let k = 0; k < 2; k++) c.fillRect(Math.round(rx + 4 + R() * (rw - 14)), ry, 3 + Math.floor(R() * 5), 3);
    }
  }
  if (h.burnt) {                                             // verkohlte Dachsparren ragen aus dem Loch
    const top = gy - H + 16 - (layers - 1) * 4;
    vbox(c, x + w / 2 - 10, top - 10, 2, 10, beam, 1);
    vbox(c, x + w / 2 + 6, top - 7, 2, 7, beam, 1);
  }
  if (h.burnt) { c.fillStyle = '#ff6a2a'; for (let i = 0; i < 6; i++) c.fillRect(x + R() * w, gy - H + 14 + R() * 10, 1, 1); }
}
function drawCart(c, s, gy) {
  const x = s.x, y = gy - s.h;
  vbox(c, x, y + 2, s.w, 10, '#6b4a2e', 2);
  vbox(c, x - 2, y, s.w + 4, 3, '#8a6038', 2);
  for (const wx of [x + 4, x + s.w - 14]) {
    vbox(c, wx, gy - 10, 10, 10, '#3a2418', 1);
    c.fillStyle = '#8a6038'; c.fillRect(wx + 4, gy - 6, 2, 2);
  }
  vbox(c, x + s.w, y + 6, 14, 2, '#6b4a2e', 1);               // Deichsel
}
function drawCrates(c, s, gy, R) {
  for (let y = 0; y < s.h; y += 14) {
    const off = (y / 14) % 2 ? 1 : -1;
    vbox(c, s.x + off, gy - y - 14, s.w, 14, R() < 0.5 ? '#8a6038' : '#7a5230', 2);
    c.fillStyle = '#4a3020'; c.fillRect(s.x + off, gy - y - 8, s.w, 1); c.fillRect(s.x + off + s.w / 2, gy - y - 14, 1, 14);
  }
}

// ---------- Ebenen erzeugen ----------
function buildSky(bands, sun) {
  return makeLayer(VW, VH, c => {
    const bh = 18;
    bands.forEach((col, i) => {
      c.fillStyle = col; c.fillRect(0, i * bh, VW, bh);
      if (i > 0) { c.fillStyle = bands[i - 1]; for (let x = i % 2; x < VW; x += 2) c.fillRect(x, i * bh, 1, 1); }
    });
    c.fillStyle = bands[bands.length - 1]; c.fillRect(0, bands.length * bh, VW, VH);
    if (sun) {
      const [sx, sy, r, c1, c2] = sun;
      for (let y = -r; y <= r; y++) {
        if (y > 4 && y % 6 < 2) continue;
        const w = Math.floor(Math.sqrt(r * r - y * y));
        c.fillStyle = y < -8 ? c1 : c2;
        c.fillRect(sx - w, sy + y, w * 2, 1);
      }
    }
    const R = rng(7); c.fillStyle = '#f6e7ff';
    for (let i = 0; i < 30; i++) c.fillRect((R() * VW) | 0, (R() * 50) | 0, 1, 1);
  });
}
function buildMountains(cBody, cTop, snow) {
  return makeLayer(Math.ceil(VW + (LEVEL.w - VW) * 0.15) + 8, VH, (c, w) => {
    for (let x = 0; x < w; x += 4) {
      const h = 52 + Math.sin(x * 0.013) * 24 + Math.sin(x * 0.037 + 1) * 12 + Math.sin(x * 0.09) * 4;
      const top = Math.round((170 - h) / 2) * 2;
      c.fillStyle = cBody; c.fillRect(x, top, 4, VH - top);
      c.fillStyle = cTop; c.fillRect(x, top, 4, 2);
      if (snow && h > 72) { c.fillStyle = snow; c.fillRect(x, top, 4, Math.round((h - 72) * 0.5) + 2); }
    }
  });
}

function buildWorld() {
  if (LEVEL.grid) { buildRoomArt(); return; }
  const gy = LEVEL.ground;
  if (LEVEL.theme === 'shrine') {
    BG.sky = buildSky(['#1d1238', '#2b1647', '#43195a', '#62215f', '#86305f', '#ad445b', '#d0625a', '#e8865f', '#f4a86a'], [276, 108, 30, '#ffe6a8', '#ffc987']);
    BG.far = buildMountains('#4b2457', '#6a3470', '#e9d6f0');
    BG.mid = makeLayer(Math.ceil(VW + (LEVEL.w - VW) * 0.4) + 8, VH, (c, w) => {
      const R = rng(11);
      for (let x = 0; x < w; x += 2) {
        const h = 30 + Math.sin(x * 0.02) * 10 + Math.sin(x * 0.051 + 2) * 6;
        const top = Math.round(190 - h);
        c.fillStyle = '#301a40'; c.fillRect(x, top, 2, VH - top);
        c.fillStyle = '#41245a'; c.fillRect(x, top, 2, 1);
      }
      drawPagoda(c, 300, 168); drawPagoda(c, 690, 172);
      for (const tx of [120, 460, 560, 820]) {
        c.fillStyle = '#26132f'; c.fillRect(tx - 1, 150, 3, 26);
        for (let i = 0; i < 26; i++) vbox(c, tx + (R() - 0.5) * 34, 146 + (R() - 0.5) * 14, 5, 3, R() < 0.5 ? '#7a3a62' : '#8f4772', 1);
      }
    });
    BG.world = makeLayer(LEVEL.w, VH, c => {
      const R = rng(23);
      drawTorii(c, 110, gy, 74, '#c8372d', '#2a1a22');
      for (const x of [520, 800, 1090, 1370]) drawSakura(c, x, gy, R, 1);
      drawTorii(c, 1010, gy, 60, '#b8322a', '#2a1a22');
      vbox(c, 1190, gy - 22, 30, 22, '#7a4b33', 3);
      vbox(c, 1185, gy - 28, 40, 6, '#2a1a22', 3);
      c.fillStyle = '#ffd36b'; c.fillRect(1201, gy - 16, 8, 8);
      for (const x of LEVEL.lanterns) drawLantern(c, x, gy);
      drawGround(c, R, ['#5c9a45', '#67a84f'], ['#7a6a62', '#6e5f58'], '#3d2a22', '#7cc25e');
      drawPlats(c, '#8a5a3a', '#c8372d');
    });
  } else {
    // Nacht, rot vom Feuer
    BG.sky = buildSky(['#0e0816', '#160b1c', '#210e20', '#321222', '#481622', '#651d22', '#872a22', '#a83e24', '#c45a2a'], [70, 40, 14, '#f3e2d0', '#d8c2b0']);
    BG.far = buildMountains('#22101e', '#331626', null);
    BG.mid = makeLayer(Math.ceil(VW + (LEVEL.w - VW) * 0.4) + 8, VH, (c, w) => {
      const R = rng(31);
      for (let x = 0; x < w; x += 2) {
        const h = 26 + Math.sin(x * 0.017) * 8 + Math.sin(x * 0.047 + 2) * 5;
        const top = Math.round(190 - h);
        c.fillStyle = '#1c0e18'; c.fillRect(x, top, 2, VH - top);
      }
      // ferne Häuser, manche brennen
      for (let x = 20; x < w; x += 70 + ((R() * 50) | 0)) {
        const hw = 30 + R() * 20, hh = 14 + R() * 8, top = 172 - hh;
        c.fillStyle = '#140a12'; c.fillRect(x, top, hw, hh + 20);
        for (let i = 0; i < 5; i++) c.fillRect(x - 4 + i * 2, top - i * 2, hw + 8 - i * 4, 2);
        if (R() < 0.55) {
          c.fillStyle = '#ff7a2a'; c.fillRect(x + hw / 2 - 4, top - 18, 8, 10);
          c.fillStyle = '#ffc04a'; c.fillRect(x + hw / 2 - 2, top - 14, 4, 6);
          c.fillStyle = 'rgba(255,120,40,0.18)'; c.fillRect(x - 10, top - 30, hw + 20, 40);
        } else { c.fillStyle = '#ffb347'; c.fillRect(x + 6, top + 6, 3, 3); }
      }
      drawPagoda(c, 520, 172, '#2a1420', '#120a10', '#ff8a3a');
    });
    BG.world = makeLayer(LEVEL.w, VH, c => {
      const R = rng(41);
      for (const h of LEVEL.houses) drawHouse(c, h, gy, R);
      drawSakura(c, 340, gy, R, 0.8, ['#6a2a3a', '#7a3444', '#5a2232']);
      drawSakura(c, 1560, gy, R, 0.9, ['#6a2a3a', '#7a3444', '#5a2232']);
      drawTorii(c, 2200, gy, 70, '#9a2a24', '#1e1216');
      // Brunnen auf dem Dorfplatz
      vbox(c, 2330, gy - 16, 30, 16, '#6e6a66', 2);
      vbox(c, 2332, gy - 40, 3, 24, '#4a3020', 1); vbox(c, 2355, gy - 40, 3, 24, '#4a3020', 1);
      vbox(c, 2326, gy - 44, 38, 4, '#3a2418', 2);
      // Dorfschrein hinten am Platz
      vbox(c, 2500, gy - 46, 70, 46, '#6a3a2a', 3);
      for (let i = 0; i < 5; i++) vbox(c, 2490 + i * 4, gy - 52 - i * 4, 90 - i * 8, 4, '#2a1a1a', 2);
      // Zäune
      for (const fx of [250, 610, 1080, 1530, 2090]) {
        vbox(c, fx, gy - 10, 34, 2, '#5a3a24', 1); vbox(c, fx, gy - 5, 34, 2, '#5a3a24', 1);
        for (let k = 0; k < 34; k += 8) vbox(c, fx + k, gy - 14, 2, 14, '#6b4a2e', 1);
      }
      for (const s of LEVEL.solids) s.kind === 'cart' ? drawCart(c, s, gy) : drawCrates(c, s, gy, R);
      drawGround(c, R, ['#4a5a30', '#55663a'], ['#5a4636', '#4e3d30'], '#2e2018', '#6a7a44');
      // Feuerspuren auf dem Weg
      c.fillStyle = '#1a1210';
      for (const f of LEVEL.fires) if (!f.y) c.fillRect(f.x - 14 * f.s, gy, 28 * f.s, 2);
      drawPlats(c, '#6b4a2e', '#3a2418');
    });
  }
  PETALS.length = 0;
  for (let i = 0; i < 26; i++) PETALS.push({ x: Math.random() * VW, y: Math.random() * VH, s: 0.3 + Math.random() * 0.6, p: Math.random() * 6 });
  SMOKE.length = 0;
}
function drawGround(c, R, grass, stone, earth, tuft) {
  const gy = LEVEL.ground;
  c.fillStyle = earth; c.fillRect(0, gy, LEVEL.w, VH - gy);
  for (let x = 0; x < LEVEL.w; x += 16) {
    vbox(c, x, gy + 4, 16, 9, (x / 16) % 2 ? stone[0] : stone[1], 1);
    vbox(c, x, gy, 16, 4, (x / 16) % 3 ? grass[0] : grass[1], 2);
    c.fillStyle = mixHex(earth, -0.2);
    for (let k = 0; k < 3; k++) c.fillRect(x + ((R() * 16) | 0), gy + 16 + ((R() * 9) | 0), 2, 1);
    if (R() < 0.4) { c.fillStyle = tuft; c.fillRect(x + ((R() * 14) | 0), gy - 4, 1, 2); }
  }
}
function drawPlats(c, wood, trim) {
  for (const p of LEVEL.plats) {
    vbox(c, p.x + 6, p.y + 5, 3, LEVEL.ground - p.y - 5, '#5a3424', 1);
    vbox(c, p.x + p.w - 9, p.y + 5, 3, LEVEL.ground - p.y - 5, '#5a3424', 1);
    vbox(c, p.x, p.y, p.w, 5, wood, 3);
    c.fillStyle = trim; c.fillRect(p.x, p.y + 4, p.w, 1);
  }
}

function loadLevel(id) {
  LEVEL = LEVELS[id];
  LEVEL.lockL = 0; LEVEL.lockR = LEVEL.w;
  FIRE_LEVEL = LEVEL.theme === 'village' ? 1 : 0;
  buildWorld();
}

// ---------- Feuer ----------
function drawFlame(ctx, x, gy, s, t) {
  const cols = ['#c8372d', '#ff6a2a', '#ffa23a', '#ffe07a'];
  for (let i = 0; i < 4; i++) {
    const w = (16 - i * 4) * s, h = (22 - i * 4) * s * (0.85 + Math.sin(t * 0.3 + i * 1.7 + x) * 0.15);
    const sway = Math.sin(t * 0.17 + i + x * 0.1) * 2 * s;
    vbox(ctx, x - w / 2 + sway, gy - h, w, h, cols[i], i ? 0 : 1);
  }
  // Flammenzungen
  for (let k = 0; k < 3; k++) {
    const ph = (t * 0.9 + k * 13 + x) % 20;
    ctx.fillStyle = ph < 10 ? '#ffa23a' : '#ff6a2a';
    ctx.fillRect(Math.round(x - 6 * s + k * 6 * s), Math.round(gy - 22 * s - ph * s), 2, 2);
  }
}
function updateFires() {
  if (!LEVEL.fires.length) return;
  if (G.frame % 3 === 0 && FIRE_LEVEL > 0.05) {
    for (const f of LEVEL.fires) {
      if (Math.abs(f.x - G.cam.x - VW / 2) > VW) continue;
      if (Math.random() < 0.5 * FIRE_LEVEL) SMOKE.push({ x: f.x + (Math.random() - 0.5) * 10 * f.s, y: LEVEL.ground + f.y - 18 * f.s, vx: -0.15 - Math.random() * 0.2, vy: -0.4 - Math.random() * 0.3, r: 3 + Math.random() * 3, life: 120 });
    }
  }
  for (const s of SMOKE) { s.x += s.vx; s.y += s.vy; s.r += 0.05; s.life--; }
  for (let i = SMOKE.length - 1; i >= 0; i--) if (SMOKE[i].life <= 0) SMOKE.splice(i, 1);
}
function drawFires(ctx, front) {
  if (!LEVEL.fires.length) return;
  for (const s of SMOKE) {
    if (front) break;
    ctx.globalAlpha = Math.min(0.35, s.life / 200);
    ctx.fillStyle = '#2a1e26'; ctx.fillRect(Math.round(s.x - s.r), Math.round(s.y - s.r), Math.round(s.r * 2), Math.round(s.r * 2));
  }
  ctx.globalAlpha = 1;
  if (FIRE_LEVEL <= 0.02) return;
  for (const f of LEVEL.fires) {
    if (!!f.wall !== front) continue;
    if (Math.abs(f.x - G.cam.x - VW / 2) > VW / 2 + 60) continue;
    const s = f.s * FIRE_LEVEL, gy = LEVEL.ground + f.y;
    if (f.wall) {   // brennende Balken quer über dem Weg
      vbox(ctx, f.x - 18, gy - 14, 36, 5, '#2a1a14', 2);
      vbox(ctx, f.x - 14, gy - 26, 4, 26, '#2a1a14', 1);
      vbox(ctx, f.x + 10, gy - 22, 4, 22, '#2a1a14', 1);
      for (let k = -1; k <= 1; k++) drawFlame(ctx, f.x + k * 10, gy, s * 0.9, G.frame + k * 7);
    } else drawFlame(ctx, f.x, gy, s, G.frame);
    // weicher Lichtschein in drei Stufen
    ctx.globalCompositeOperation = 'lighter';
    const a = (0.045 + Math.sin(G.frame * 0.2 + f.x) * 0.015) * FIRE_LEVEL;
    for (let k = 1; k <= 3; k++) {
      const r = (14 + k * 10) * f.s;
      ctx.fillStyle = `rgba(255,110,40,${a})`;
      ctx.fillRect(f.x - r, gy - 12 * f.s - r * 0.9, r * 2, r * 1.6);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
}

function drawBackground(ctx) {
  ctx.drawImage(BG.sky, 0, 0);
  const oy = LEVEL.grid ? Math.round((LEVEL.h - VH - (G.cam.y || 0)) * 0.08) : 0;   // leichte Tiefe beim Klettern
  ctx.drawImage(BG.far, -Math.round(G.cam.x * 0.15), oy);
  ctx.drawImage(BG.mid, -Math.round(G.cam.x * 0.4), oy * 2);
  if (LEVEL.theme === 'village' && FIRE_LEVEL > 0) {   // rotes Flackern am Horizont
    ctx.fillStyle = `rgba(255,80,30,${(0.06 + Math.sin(G.frame * 0.05) * 0.02) * FIRE_LEVEL})`;
    ctx.fillRect(0, 110, VW, 80);
  }
}
function drawWorld(ctx) {
  ctx.drawImage(BG.world, 0, 0);
  drawFires(ctx, false);
  ctx.globalCompositeOperation = 'lighter';
  for (const x of LEVEL.lanterns) {
    const f = 0.12 + Math.sin(G.frame * 0.2 + x) * 0.03;
    ctx.fillStyle = `rgba(255,170,80,${f})`;
    ctx.fillRect(x - 12, LEVEL.ground - 40, 24, 22);
    ctx.fillRect(x - 7, LEVEL.ground - 45, 14, 32);
  }
  ctx.globalCompositeOperation = 'source-over';
}
// Blütenblätter (Schrein) oder Funken (Dorf)
const partKind = () => LEVEL.grid ? themeOf().parts : LEVEL.theme === 'village' ? 'embers' : 'petals';
function updatePetals() {
  const k = partKind(), embers = k === 'embers' || k === 'sparkle';
  for (const p of PETALS) {
    p.p += 0.05;
    if (k === 'rain') { p.x -= 1.2; p.y += 5 + p.s * 3; if (p.y > VH) { p.y = -6; p.x = Math.random() * (VW + 60); } }
    else if (k === 'dust') { p.x += Math.sin(p.p) * 0.15; p.y += Math.cos(p.p * 0.7) * 0.1; }
    else if (embers) {
      p.x += -0.2 + Math.sin(p.p * 1.3) * 0.4; p.y -= 0.3 + p.s * 0.5;
      if (p.y < -4) { p.y = VH + 2; p.x = Math.random() * VW; }
    } else {
      p.x += -0.3 - p.s * 0.6 + Math.sin(p.p) * 0.3; p.y += 0.25 + p.s * 0.3;
      if (p.y > VH) { p.y = -4; p.x = Math.random() * VW + 40; }
    }
    if (p.x < -4) p.x = VW + 4;
  }
}
const PART_COLS = { leaves: ['#8fbf6a', '#5f9a44'], snow: ['#ffffff', '#d8e0f0'], sparkle: ['#fff6c0', '#ffd36b'], rain: ['#8a8ab8', '#6a6a98'], dust: ['#5a5066', '#7a6a8a'], embers: ['#ffd36b', '#ff7a2a'], petals: ['#f9cfdc', '#ee93b0'] };
function drawPetals(ctx) {
  if (LEVEL.grid) {
    const k = partKind(), cl = PART_COLS[k] || PART_COLS.leaves;
    for (const p of PETALS) {
      if (k === 'sparkle' && (G.frame + (p.p * 10 | 0)) % 20 < 6) continue;
      ctx.fillStyle = p.s > 0.6 ? cl[0] : cl[1];
      const x = Math.round(p.x - G.cam.x * 0.1 * p.s) % (VW + 8);
      ctx.fillRect(x < 0 ? x + VW + 8 : x, Math.round(p.y), k === 'leaves' || k === 'petals' ? 2 : 1, k === 'rain' ? 4 : 1);
    }
    return;
  }
  const embers = LEVEL.theme === 'village';
  if (embers && FIRE_LEVEL < 0.1) return;
  for (const p of PETALS) {
    ctx.fillStyle = embers ? (p.s > 0.6 ? '#ffd36b' : '#ff7a2a') : (p.s > 0.6 ? '#f9cfdc' : '#ee93b0');
    const x = Math.round(p.x - G.cam.x * 0.1 * p.s) % (VW + 8);
    ctx.fillRect(x < 0 ? x + VW + 8 : x, Math.round(p.y), p.s > 0.6 ? 2 : 1, embers ? (G.frame + (p.p * 10 | 0)) % 6 < 3 ? 1 : 2 : 1);
  }
}

// ---------- Physik ----------
// Einbahn-Plattformen (von unten durchspringbar), feste Hindernisse (solids) und Kampf-Sperren (lockL/lockR)
function moveBody(e) {
  if (LEVEL.grid) return moveGrid(e);
  const half = e.w / 2, prevX = e.x;
  e.x += e.vx;
  e.wall = 0;
  const lo = (LEVEL.lockL || 0) + half, hi = (LEVEL.lockR || LEVEL.w) - half;
  if (e.x < lo) { e.x = lo; e.wall = -1; }
  else if (e.x > hi) { e.x = hi; e.wall = 1; }
  for (const s of LEVEL.solids) {
    const top = LEVEL.ground - s.h;
    if (e.y > top + 0.5 && e.x + half > s.x && e.x - half < s.x + s.w) {
      if (prevX <= s.x + s.w / 2) { e.x = s.x - half; e.wall = 1; } else { e.x = s.x + s.w + half; e.wall = -1; }
    }
  }
  const prev = e.y;
  e.y += e.vy;
  e.onGround = false; e.plat = null;
  if (e.drop > 0) e.drop--;
  if (e.y < e.h + 6) { e.y = e.h + 6; if (e.vy < 0) e.vy = 0; }
  if (e.vy >= 0) {
    let landY = null;
    if (e.y >= LEVEL.ground) landY = LEVEL.ground;
    for (const s of LEVEL.solids) {
      const top = LEVEL.ground - s.h;
      if (prev <= top + 0.5 && e.y >= top && e.x + half > s.x + 1 && e.x - half < s.x + s.w - 1) { landY = top; break; }
    }
    if (landY === null && !(e.drop > 0)) {
      for (const p of LEVEL.plats) {
        if (prev <= p.y && e.y >= p.y && e.x >= p.x - half + 2 && e.x <= p.x + p.w + half - 2) { landY = p.y; e.plat = p; break; }
      }
    }
    if (landY !== null) { e.y = landY; e.landVy = e.vy; e.vy = 0; e.onGround = true; }
  }
}
