'use strict';
// ============================================================
//  Skelett-Rig: schlanke Figuren mit Gelenken, weiche Posen-Übergänge
//
//  Winkel in Grad: 0 = gerade nach unten, positiv = nach vorne (Blickrichtung),
//  90 = waagerecht nach vorne, 180 = gerade nach oben, -90 = nach hinten.
//  Torso: 0 = aufrecht, positiv = nach vorne gelehnt.
//  Eine Pose: { t: Torso, h: Kopf, aB/aF: hinterer/vorderer Arm [Oberarm, Unterarm],
//               lB/lF: hinteres/vorderes Bein [Oberschenkel, Schienbein] }
// ============================================================

const DEG = Math.PI / 180;

function mixHex(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = n >> 8 & 255, b = n & 255;
  if (f > 0) { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
  else { r *= 1 + f; g *= 1 + f; b *= 1 + f; }
  return '#' + ((1 << 24) | ((r | 0) << 16) | ((g | 0) << 8) | (b | 0)).toString(16).slice(1);
}

function pose(t, aB, aF, lB, lF, h = 0) { return { t, h, aB, aF, lB, lF }; }
function clonePose(p) { return { t: p.t, h: p.h, aB: p.aB.slice(), aF: p.aF.slice(), lB: p.lB.slice(), lF: p.lF.slice() }; }
function lerpPose(cur, tgt, k) {
  cur.t += (tgt.t - cur.t) * k; cur.h += (tgt.h - cur.h) * k;
  for (const key of ['aB', 'aF', 'lB', 'lF']) for (let i = 0; i < 2; i++) cur[key][i] += (tgt[key][i] - cur[key][i]) * k;
}
// Lauf-/Gehzyklus: Beine schwingen gegengleich, Knie beugen sich beim Vorschwingen
function cyclePose(t, speed, amp, lean, h = 0) {
  const p = t * speed;
  const leg = q => { const th = amp * Math.sin(q); return [th, th - (10 + 60 * Math.max(0, Math.cos(q)))]; };
  const arm = q => { const u = -amp * 0.8 * Math.sin(q); return [u, u + 75]; };
  return { t: lean, h, lF: leg(p), lB: leg(p + Math.PI), aF: arm(p), aB: arm(p + Math.PI) };
}

// Gelenkpositionen aus einer Pose berechnen (Füße bei 0,0, Blick nach rechts)
function solveRig(R, B, grounded) {
  const dir = a => [Math.sin(a * DEG), Math.cos(a * DEG)];
  const add = (p, d, l) => [p[0] + d[0] * l, p[1] + d[1] * l];
  const lFt = dir(R.lF[0]), lFs = dir(R.lF[1]), lBt = dir(R.lB[0]), lBs = dir(R.lB[1]);
  const ext = Math.max(B.th * lFt[1] + B.sh * lFs[1], B.th * lBt[1] + B.sh * lBs[1], 3);
  const hip = [0, grounded ? -ext - 1 : -(B.th + B.sh) * 0.94 - 1];
  const td = [Math.sin(R.t * DEG), -Math.cos(R.t * DEG)];
  const hd = [Math.sin((R.t + R.h) * DEG), -Math.cos((R.t + R.h) * DEG)];
  const neck = add(hip, td, B.torso), sh = add(hip, td, B.torso - B.shDrop);
  const eF = add(sh, dir(R.aF[0]), B.ua), eB = add(sh, dir(R.aB[0]), B.ua);
  const kF = add(hip, lFt, B.th), kB = add(hip, lBt, B.th);
  return {
    hip, td, hd, neck, sh, add,
    head: add(neck, hd, B.neck + B.headH / 2),
    kF, fF: add(kF, lFs, B.sh), kB, fB: add(kB, lBs, B.sh),
    eF, hF: add(eF, dir(R.aF[1]), B.fa), eB, hB: add(eB, dir(R.aB[1]), B.fa),
  };
}

// Sammelt Pixel-Blöcke einer Ebene und zeichnet sie mit Voxel-Tiefe
class Stamps {
  constructor() { this.list = []; }
  seg(a, b, w0, w1, col) {
    const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.max(1, Math.ceil(Math.hypot(dx, dy)));
    for (let i = 0; i <= n; i++) {
      const k = i / n, w = Math.max(1, Math.round(w0 + (w1 - w0) * k));
      this.list.push([Math.round(a[0] + dx * k - w / 2), Math.round(a[1] + dy * k - w / 2), w, w, col]);
    }
  }
  // Kette (Haare, Stoff), die mit einem Winkel nach hinten weht
  chain(a, ang, len, w0, w1, col, wave = 0) {
    const half = len / 2;
    const d1 = [Math.sin(ang * DEG), Math.cos(ang * DEG)];
    const m = [a[0] + d1[0] * half, a[1] + d1[1] * half];
    const a2 = (ang - 12 - wave) * DEG;
    const e = [m[0] + Math.sin(a2) * half, m[1] + Math.cos(a2) * half];
    this.seg(a, m, w0, (w0 + w1) / 2, col);
    this.seg(m, e, (w0 + w1) / 2, w1, col);
    return e;
  }
  rect(x, y, w, h, col) { this.list.push([Math.round(x), Math.round(y), w, h, col]); }
  draw(ctx, ox, oy, f, tint) {
    ox = Math.round(ox); oy = Math.round(oy);
    const L = this.list;
    for (const s of L) {
      ctx.fillStyle = shade(tint || s[4], -0.45);
      ctx.fillRect((f > 0 ? ox + s[0] : ox - s[0] - s[2]) + 1, oy + s[1] - 1, s[2], s[3]);
    }
    for (const s of L) {
      ctx.fillStyle = tint || s[4];
      ctx.fillRect(f > 0 ? ox + s[0] : ox - s[0] - s[2], oy + s[1], s[2], s[3]);
    }
    L.length = 0;
  }
}
const _S = new Stamps();
const px = (ctx, ox, oy, f, x, y, w, h, col) => {
  ctx.fillStyle = col;
  ctx.fillRect(Math.round(f > 0 ? ox + x : ox - x - w), Math.round(oy + y), w, h);
};
// Wehender Stoff: je schneller/fallender, desto mehr nach hinten/oben
function flowAngle(o, f, base, k) {
  const vxf = (o.vx || 0) * f, vy = o.vy || 0;
  return -clamp(base + Math.max(0, vxf) * k + vy * 12, 0, 165) + Math.sin((o.t || 0) * 0.2) * 5;
}

// Alte Block-Zeichnung (nur noch für die Trainingspuppe)
function rigBox(ctx, ox, oy, f, px_, py, w, h, col, d) {
  vbox(ctx, f > 0 ? ox + px_ : ox - px_ - w, oy + py, w, h, col, d === undefined ? 2 : d);
}

// ============================================================
//  HELD: Körperbau je nach Volk (leicht / mittel / schwer)
// ============================================================
const BUILDS = {
  light:  { th: 10, sh: 9, torso: 12, shDrop: 2, neck: 1, headH: 6, headW: 5, ua: 7, fa: 7, thighW: 3, shinW: 2, waist: 3, chest: 5, arm: 2, h: 39 },
  medium: { th: 9, sh: 9, torso: 13, shDrop: 2, neck: 1, headH: 6, headW: 5, ua: 7, fa: 7, thighW: 3, shinW: 2, waist: 4, chest: 6, arm: 2, h: 40 },
  heavy:  { th: 10, sh: 10, torso: 15, shDrop: 3, neck: 1, headH: 7, headW: 6, ua: 8, fa: 8, thighW: 4, shinW: 3, waist: 6, chest: 9, arm: 3, h: 46 },
  ape:    { th: 8, sh: 8, torso: 12, shDrop: 2, neck: 1, headH: 7, headW: 6, ua: 8, fa: 9, thighW: 3, shinW: 2, waist: 3, chest: 6, arm: 2, h: 37 },   // Steinaffe: kurze Beine, lange Arme
};
// Eigene Zeichnungen einzelner Rüstungen (kunst.js): back, backLeg, backArm, torso, head, crown, shoulder, fx
const HERO_ART = {};
const HERO_POSES = {
  idle:     pose(4, [15, 110], [28, 125], [-14, -6], [16, 6]),
  jump:     pose(6, [-30, 30], [40, 110], [10, -45], [55, -5]),
  fall:     pose(2, [-60, -30], [70, 95], [-10, -25], [20, 5]),
  windup:   pose(-8, [30, 120], [-25, 70], [-20, -10], [22, 8]),
  jab:      pose(10, [15, 120], [86, 90], [-24, -10], [26, 10]),
  cross:    pose(18, [84, 90], [35, 135], [-30, -14], [24, 8]),
  kick:     pose(-20, [-45, -10], [45, 140], [-6, -3], [92, 92]),
  palm:     pose(22, [-60, -25], [80, 84], [-36, -26], [32, 16]),
  upper:    pose(-8, [-30, 15], [172, 178], [0, -6], [45, -20]),
  airkick:  pose(-10, [-60, -20], [60, 130], [10, -60], [90, 86]),
  airkick2: pose(-24, [-80, -40], [40, 125], [0, -50], [125, 122]),
  dive:     pose(20, [-100, -60], [100, 120], [-10, -90], [45, 40]),
  slamUp:   pose(-5, [168, 178], [175, 182], [50, -30], [60, -20]),
  slam:     pose(14, [20, 0], [30, 10], [40, -50], [50, -40]),
  grab:     pose(15, [75, 80], [82, 86], [-26, -10], [26, 10]),
  hold:     pose(-6, [110, 130], [120, 140], [-20, -10], [20, 10]),
  throw:    pose(26, [-60, -90], [100, 108], [-40, -26], [36, 16]),
  dash:     pose(38, [-65, -45], [-40, -20], [-62, -80], [40, 0]),
  hurt:     pose(-20, [-60, -30], [-30, 10], [-10, -5], [16, 22]),
  land:     pose(22, [10, 90], [30, 100], [30, -60], [60, -30]),
  lie:      pose(-88, [-85, -95], [-80, -100], [86, 90], [88, 92]),        // liegt am Boden (Aufwachen)
  cower:    pose(32, [70, 150], [80, 160], [40, -80], [70, -50]),          // duckt sich, Arme über dem Kopf
  cheer:    pose(-2, [150, 170], [160, 178], [-10, -5], [10, 5]),
  wave:     pose(2, [15, 110], [150, 200], [-12, -6], [14, 6]),
  guard:    pose(-6, [70, 150], [80, 165], [-26, -12], [28, 12]),          // Parieren: Waffe/Arme schräg vor dem Körper
  deflect:  pose(14, [110, 60], [120, 70], [-34, -20], [32, 14]),          // Parade gelungen: Angriff weggeschlagen

  // Waffen-Posen: die Waffe zeigt immer in Richtung des vorderen Unterarms
  wpBack:       pose(-10, [40, 100], [-40, -90], [-20, -10], [22, 8]),      // Waffe nach hinten (Ausholen)
  wpFwd:        pose(16, [-40, -20], [85, 90], [-36, -24], [34, 14]),       // Waffe waagerecht nach vorn
  wpUp:         pose(-10, [150, 175], [160, 200], [-20, -10], [22, 8]),     // über dem Kopf
  wpDownFwd:    pose(26, [60, 40], [70, 45], [-40, -28], [38, 16]),         // Hieb nach unten beendet
  wpLow:        pose(12, [-20, -30], [-15, -40], [30, -60], [60, -30]),     // tief hinten, geduckt
  wpRise:       pose(-12, [150, 170], [150, 175], [0, -6], [45, -20]),      // Aufwärtsschwung beendet
  wpThrustWind: pose(-6, [10, 80], [-30, 80], [-20, -10], [22, 8]),
  wpThrust:     pose(20, [80, 88], [86, 90], [-38, -26], [36, 16]),
  wpCrossBack:  pose(10, [30, 120], [60, 170], [-20, -10], [22, 8]),
  wpSweep:      pose(30, [55, 60], [55, 65], [30, -60], [60, -30]),         // tiefer Feger
  wpAirBack:    pose(-8, [40, 100], [-40, -90], [10, -50], [50, -10]),
  wpAirFwd:     pose(10, [-40, -20], [85, 95], [10, -50], [50, -10]),
  wpAirUp:      pose(-10, [150, 175], [160, 200], [10, -50], [50, -10]),
  wpAirDown:    pose(15, [20, 10], [25, 5], [10, -60], [40, -40]),
  wpAirDownFwd: pose(25, [60, 40], [60, 40], [10, -50], [50, -10]),
};
function heroPose(name, t) {
  if (name === 'run') return cyclePose(t, 0.3, 38, 12);
  if (name === 'spin') return (t >> 2) & 1 ? HERO_POSES.wpFwd : HERO_POSES.wpBack;
  if (name === 'idle') { const p = clonePose(HERO_POSES.idle); p.t += Math.sin(t * 0.06) * 2; p.aF[1] += Math.sin(t * 0.06) * 4; return p; }
  return HERO_POSES[name] || HERO_POSES.idle;
}

// Waffe in der vorderen Hand, ausgerichtet am Unterarm
// P = Aussehen einer Variante: h Griff/Schaft, g Beschlag, b Klinge, len Länge
function weaponStamps(S, e, h, id, tint, P = {}) {
  const dx = h[0] - e[0], dy = h[1] - e[1], l = Math.hypot(dx, dy) || 1, d = [dx / l, dy / l];
  const L = P.len || 1, at = k => [h[0] + d[0] * k * (k > 0 ? L : 1), h[1] + d[1] * k * (k > 0 ? L : 1)], c = col => tint || col;
  const n = [-d[1], d[0]], pt = (k, s) => { const a = at(k); return [a[0] + n[0] * s, a[1] + n[1] * s]; };
  if (P.s && WEAPON_SHAPES[P.s]) WEAPON_SHAPES[P.s](S, at, pt, P, c);
  else switch (id) {
    case 'faust':
      if (P.b) { S.seg(at(-3), at(0.5), 3, 3, c(P.b)); if (P.g) S.seg(at(-0.5), at(0.5), 3, 3, c(P.g)); } break;
    case 'tanto':
      S.seg(at(-2), at(1), 2, 2, c(P.h || '#3a2418')); S.seg(at(1.5), at(2), 3, 3, c(P.g || '#c9a24a'));
      S.seg(at(2.5), at(8), 2, 1, c(P.b || '#dfe6ee')); break;
    case 'bo':
      S.seg(at(-12), at(20), 2, 2, c(P.h || '#8a5a34'));
      S.seg(at(19), at(21), 2, 2, c(P.g || '#c9a24a')); S.seg(at(-13), at(-11), 2, 2, c(P.g || '#c9a24a')); break;
    case 'jian':
      S.seg(at(-3), at(1), 2, 2, c(P.h || '#3a2418')); S.seg(at(1.5), at(2), 4, 4, c(P.g || '#c9a24a'));
      S.seg(at(3), at(18), 2, 1, c(P.b || '#dfe6ee')); break;
    case 'kanabo':
      S.seg(at(-3), at(21), 2, 5, c(P.h || '#46404f'));
      if (P.g) for (const k of [8, 13, 18]) S.seg(at(k), at(k + 0.5), 6, 6, c(P.g)); break;
    case 'guandao':
      S.seg(at(-14), at(19), 2, 2, c(P.h || '#6b3a22')); S.seg(at(18), at(19), 3, 3, c(P.g || '#c8372d'));
      S.seg(at(19), at(29), 4, 2, c(P.b || '#dfe6ee')); break;
  }
  return at({ tanto: 8, bo: 20, jian: 18, kanabo: 21, guandao: 29 }[id] || 1);
}

// Eigene Formen der Waffen-Varianten (gleiche Angriffe, anderes Modell)
const flick = () => (Date.now() / 110 | 0) % 2;
const WEAPON_SHAPES = {
  // --- Fäuste ---
  platten(S, at, pt, P, c) {                                     // dicke Plattenhandschuhe mit Nieten
    S.seg(at(-4), at(0.5), 4, 4, c(P.b)); S.seg(at(-5), at(-4), 5, 5, c(P.g));
    S.rect(pt(0.5, -1.5)[0], pt(0.5, -1.5)[1], 1, 1, c(P.g)); S.rect(pt(0.5, 1.5)[0], pt(0.5, 1.5)[1], 1, 1, c(P.g));
  },
  krallen(S, at, pt, P, c) {                                     // drei Krallen nach vorn
    S.seg(at(-3), at(0.5), 3, 3, c(P.b)); S.seg(at(-3.5), at(-2.5), 4, 4, c('#2a1a10'));
    for (const s of [-1.5, 0, 1.5]) { S.seg(pt(1, s), pt(4, s * 1.2), 1, 1, c(P.g)); S.seg(pt(4, s * 1.2), pt(5.5, s * 1.2 + 1), 1, 1, c(P.g)); }
  },
  donner(S, at, pt, P, c) {                                      // Handschuh mit Donnerring und Funken
    S.seg(at(-4), at(0.5), 4, 4, c(P.b)); S.seg(pt(-2.5, -3), pt(-2.5, 3), 2, 2, c(P.g));
    if (flick()) { S.seg(pt(1, 0), pt(2.5, 2), 1, 1, c(P.g)); S.seg(pt(2.5, 2), pt(4, -1), 1, 1, c(P.g)); }
    else { S.seg(pt(1, 0), pt(2.5, -2), 1, 1, c(P.g)); S.seg(pt(2.5, -2), pt(4, 1), 1, 1, c(P.g)); }
  },
  // --- Tantō ---
  aikuchi(S, at, pt, P, c) {                                     // ohne Stichblatt, schlank
    S.seg(at(-2.5), at(1), 2, 2, c(P.h)); S.seg(at(1), at(1.4), 2, 2, c(P.g)); S.seg(at(1.5), at(7), 2, 1, c(P.b));
    S.seg(at(-3), at(-2.5), 2, 2, c(P.g));
  },
  blatt(S, at, pt, P, c) {                                       // breites Blatt wie eine Schuppe
    S.seg(at(-2), at(1), 2, 2, c(P.h)); S.seg(pt(1.5, -2), pt(1.5, 2), 1, 1, c(P.g));
    S.seg(at(2.5), at(5), 2, 4, c(P.b)); S.seg(at(5), at(9), 4, 1, c(P.b)); S.seg(at(3), at(7), 1, 1, c(P.g));
  },
  schatten(S, at, pt, P, c) {                                    // gezackte, leicht gebogene Klinge mit Ringknauf
    S.seg(pt(-3, -1.5), pt(-3, 1.5), 1, 1, c(P.g)); S.seg(pt(-4, 0), pt(-2, 0), 1, 1, c(P.g));
    S.seg(at(-2), at(1), 2, 2, c(P.h)); S.seg(at(1.5), at(2), 3, 3, c(P.g));
    S.seg(at(2.5), pt(7, -0.5), 2, 2, c(P.b)); S.seg(pt(7, -0.5), pt(9.5, -2), 2, 1, c(P.b));
    for (const k of [4, 6]) S.rect(pt(k, 1.5)[0], pt(k, 1.5)[1], 1, 1, c(P.b));
  },
  // --- Bō ---
  bambus(S, at, pt, P, c) {                                      // Bambus mit Knoten
    S.seg(at(-12), at(19), 2, 2, c(P.h));
    for (const k of [-10, -4, 2, 8, 14]) S.seg(at(k), at(k + 0.5), 3, 3, c(P.g));
    S.rect(pt(5, 2)[0], pt(5, 2)[1], 2, 1, c(P.g));              // kleines Blatt
  },
  eisen(S, at, pt, P, c) {                                       // dick, schwere Kappen mit Hornspitzen
    S.seg(at(-12), at(18), 3, 3, c(P.h));
    S.seg(at(15), at(20), 4, 4, c(P.g)); S.seg(at(-13), at(-9), 4, 4, c(P.g));
    S.seg(at(20), at(22), 2, 1, c('#efe3c4')); S.seg(at(-13), at(-15), 2, 1, c('#efe3c4'));
  },
  ruyi(S, at, pt, P, c) {                                        // roter Stab mit langen Goldkappen
    S.seg(at(-12), at(20), 2, 2, c(P.g));
    S.seg(at(14), at(21), 3, 3, c(P.h)); S.seg(at(-13), at(-7), 3, 3, c(P.h));
    for (const k of [13, -6]) S.seg(at(k), at(k + 0.4), 4, 4, c(P.h));
  },
  flamme(S, at, pt, P, c) {                                      // Glutstab mit Flammenbüscheln an den Enden
    S.seg(at(-12), at(20), 2, 2, c(P.h)); S.seg(at(18), at(20), 3, 3, c(P.g)); S.seg(at(-13), at(-11), 3, 3, c(P.g));
    const w = flick() ? 1 : -1;
    for (const s of [-1.5, 1.5]) { S.seg(pt(20, s), pt(23, s * 1.6 + w), 2, 1, c(P.g)); S.seg(pt(-13, s), pt(-15, s * 1.6 - w), 2, 1, c(P.g)); }
    S.rect(at(22)[0], at(22)[1], 1, 1, c('#ffe066'));
  },
  // --- Jian ---
  gelehrter(S, at, pt, P, c) {                                   // dünne Klinge, Quaste am Knauf
    S.seg(at(-3), at(1), 2, 2, c(P.h)); S.seg(pt(1.5, -1.5), pt(1.5, 1.5), 2, 2, c(P.g));
    S.seg(at(3), at(19), 1, 1, c(P.b)); S.seg(at(3), at(12), 2, 1, c(P.b));
    S.seg(at(-3), pt(-5, 2.5), 1, 1, c(P.g)); S.seg(pt(-5, 2.5), pt(-6, 4.5), 2, 2, c(P.g));
  },
  blitz(S, at, pt, P, c) {                                       // Zickzack-Klinge
    S.seg(at(-3), at(1), 2, 2, c(P.h)); S.seg(at(1.5), at(2), 4, 4, c(P.g));
    const z = [[3, 0], [6, 1.5], [9, -1], [12, 1.5], [15, -1], [18, 0.5]];
    for (let i = 0; i < z.length - 1; i++) S.seg(pt(...z[i]), pt(...z[i + 1]), i < 3 ? 2 : 1, 1, c(P.b));
    if (flick()) S.rect(at(18)[0], at(18)[1] - 1, 1, 1, c(P.g));
  },
  drache(S, at, pt, P, c) {                                      // breite Klinge, Drachen-Stichblatt und -Knauf
    S.seg(at(-4), at(1), 2, 2, c(P.h)); S.seg(at(-5.5), at(-4), 3, 3, c(P.g)); S.rect(pt(-5, 1.5)[0], pt(-5, 1.5)[1], 1, 1, c('#c8372d'));
    S.seg(pt(1.5, -3), pt(2.5, 3), 3, 2, c(P.g)); S.seg(pt(2.5, 3), pt(3.5, 4), 1, 1, c(P.g));
    S.seg(at(3), at(17), 3, 2, c(P.b)); S.seg(at(17), at(19), 2, 1, c(P.b)); S.seg(at(4), at(14), 1, 1, c(P.g));
  },
  hauer(S, at, pt, P, c) {                                       // gebogene Hauerklinge
    S.seg(at(-3), at(1), 2, 2, c(P.h)); S.seg(at(1.5), at(2), 4, 3, c(P.g));
    S.seg(at(3), pt(8, 0.8), 3, 3, c(P.b)); S.seg(pt(8, 0.8), pt(13, 2.4), 3, 2, c(P.b)); S.seg(pt(13, 2.4), pt(17, 4.8), 2, 1, c(P.b));
  },
  // --- Kanabō ---
  eiche(S, at, pt, P, c) {                                       // Holzkeule, verjüngt, Astknoten
    S.seg(at(-3), at(19), 2, 5, c(P.h)); S.seg(at(19), at(21), 5, 3, c(P.h));
    S.seg(pt(9, 2), pt(10, 2.5), 2, 2, c(P.g)); S.seg(pt(15, -2.5), pt(16, -3), 2, 2, c(P.g)); S.seg(at(-3), at(-1), 3, 3, c(P.g));
  },
  oni(S, at, pt, P, c) {                                         // Eisenkeule voller Stacheln
    S.seg(at(-3), at(22), 2, 5, c(P.h));
    for (let k = 7; k <= 21; k += 3) for (const s of [-1, 1]) S.seg(pt(k, s * 2.5), pt(k + 0.5, s * 4.5), 1, 1, c(P.g));
    S.seg(at(22), at(24), 1, 1, c(P.g));
  },
  keiler(S, at, pt, P, c) {                                      // Keule mit Hauern an der Spitze
    S.seg(at(-3), at(21), 2, 5, c(P.h)); for (const k of [9, 15]) S.seg(at(k), at(k + 0.6), 6, 6, c('#c9a24a'));
    for (const s of [-1, 1]) { S.seg(pt(19, s * 2), pt(17, s * 5.5), 2, 1, c(P.g)); S.seg(pt(17, s * 5.5), pt(15, s * 6), 1, 1, c(P.g)); }
  },
  // --- Guandao ---
  mond(S, at, pt, P, c) {                                        // Mondsichel-Klinge
    S.seg(at(-14), at(19), 2, 2, c(P.h)); S.seg(at(18), at(19.5), 3, 3, c(P.g));
    S.seg(pt(19, 0), pt(23, 2.5), 3, 3, c(P.b)); S.seg(pt(23, 2.5), pt(28, 1.5), 3, 2, c(P.b)); S.seg(pt(28, 1.5), pt(31, -2), 2, 1, c(P.b));
    S.seg(pt(20, -1), pt(25, -0.5), 1, 1, c(P.b));
  },
  sense(S, at, pt, P, c) {                                       // Sense: Klinge quer zum Schaft
    S.seg(at(-14), at(21), 2, 2, c(P.h)); S.seg(at(18), at(19.5), 3, 3, c(P.g));
    S.seg(pt(21, 0), pt(20, 4), 3, 3, c(P.b)); S.seg(pt(20, 4), pt(16, 9), 3, 2, c(P.b)); S.seg(pt(16, 9), pt(11, 11), 2, 1, c(P.b));
    S.seg(pt(19, 2), pt(15, 7), 1, 1, c(P.g));
  },
  glut(S, at, pt, P, c) {                                        // Flammenklinge
    S.seg(at(-14), at(19), 2, 2, c(P.h)); S.seg(at(17), at(19.5), 4, 4, c(P.g));
    S.seg(at(19.5), at(30), 5, 1, c(P.b)); S.seg(at(20), at(27), 2, 1, c('#ffe066'));
    const w = flick() ? 0.8 : 0;
    for (const [k, s] of [[21, 3], [24, 2.8], [27, 2]]) S.seg(pt(k, s), pt(k - 2, s + 2.5 + w), 2, 1, c(P.g));
  },
};

// Schwungspur: Linie durch die letzten Positionen der Waffenspitze, hinten blasser
function drawSlash(ctx, pts, col) {
  const n = pts.length;
  for (let i = 0; i < n - 1; i++) {
    const a = pts[i], b = pts[i + 1], k = (i + 1) / n;
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
    const w = k > 0.6 ? 2 : 1;
    for (let s = 0; s <= steps; s++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * s / steps), y = Math.round(a[1] + (b[1] - a[1]) * s / steps);
      ctx.globalAlpha = k * 0.55; ctx.fillStyle = col; ctx.fillRect(x - 1, y - 1, w + 2, w + 2);
      ctx.globalAlpha = k * 0.9; ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, w, w);
    }
  }
  ctx.globalAlpha = 1;
}

function drawHero(ctx, x, y, f, R, L, o = {}) {
  const race = byId(RACES, L.race), B = BUILDS[race.build];
  if (race.id === 'affe') R = { t: R.t + 12, h: R.h - 14, aB: R.aB, aF: R.aF, lB: R.lB, lF: R.lF };   // Affen gehen gebückt
  const AR = byId(ARMORS, L.armor), WP = byId(WEAPONS, L.weapon), AP = AR.pal || {};
  const armor = AR.base || AR.id, weapon = WP.base || WP.id;
  const K = solveRig(R, B, o.grounded !== false), S = _S, tint = o.tint, add = K.add;
  const pants = '#2b2533', wrap = '#d6ccb4', boot = '#1e1a22', ivory = '#efe3c4';
  const iron = AP.iron || '#3d4250', gold = AP.gold || '#c9a24a', leather = AP.leather || '#7a5236', leather2 = AP.leather2 || '#a27a4a';
  const dk = c => tint || mixHex(c, -0.3);
  const T = o.t || 0, hx = K.head[0], hy = K.head[1], hw = B.headW;
  const back = [-Math.cos(R.t * DEG), -Math.sin(R.t * DEG)];     // Richtung Rücken
  const helmet = armor === 'panzer', AS = AP.s, cloth = AP.cloth || L.outfit;
  const bk = (p, k) => [p[0] + back[0] * k, p[1] + back[1] * k];
  const ART = HERO_ART[AS] || null;

  // Volks-Stil: Unterschenkel/Füße, Unterarme, Krallen, Muster
  const rid = race.id, sk = L.skin, skD = mixHex(sk, -0.3), lp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const STY = {
    tengu:    { shin: '#d8b05a', foot: '#7a5a2a', fore: sk, claw: '#e8d8a0' },        // Vogelbeine, Krallen, gefiederte Arme
    kitsune:  { shin: wrap, foot: boot, fore: wrap },
    mensch:   { shin: wrap, foot: boot, fore: wrap },
    vanara:   { shin: sk, foot: skD, fore: sk, claw: null },
    affe:     { shin: sk, foot: skD, fore: sk, claw: null },                          // barfuß, Fell
    oniblut:  { shin: sk, foot: skD, fore: sk, band: '#46404f' },                     // barfuß, eiserne Reifen
    rakshasa: { shin: sk, foot: skD, fore: sk, claw: '#f3ede0', stripe: '#1a1420' },   // Tigerstreifen, Krallen
  }[rid] || { shin: wrap, foot: boot, fore: wrap };
  const stripes = (a, b, n, w) => {                     // Querstreifen entlang eines Glieds
    if (!STY.stripe) return;
    for (let i = 1; i <= n; i++) { const p = lp(a, b, i / (n + 1)); S.rect(p[0] - w / 2, p[1], w, 1, STY.stripe); }
  };
  const A = ART && { ctx, S, K, B, R, L, f, x, y, o, T, tint, dk, gold, iron, sk, rid, back, bk, add: K.add, lp, hx, hy, hw, cloth, race, AP, ivory, armor };

  // 1) Volks-Merkmale hinter dem Körper: Flügel, Fuchsschweife, Affenschwanz, Tigerschwanz
  if (race.feat === 'wings') {
    const flap = o.grounded === false ? Math.sin(T * 0.4) * 28 : Math.sin(T * 0.05) * 5;
    const base = add(K.sh, back, 1), fc = mixHex(sk, -0.15), fl = mixHex(sk, 0.18);
    S.chain(base, -(105 + flap), 19, 5, 1, dk(fc), 12);
    S.chain([base[0], base[1] + 2], -(128 + flap), 16, 4, 1, dk(sk), 10);
    S.chain([base[0], base[1] + 4], -(150 + flap), 12, 3, 1, dk(fl), 8);
  } else if (race.feat === 'fox') {
    const b = add(K.hip, K.td, 1.5), st = [b[0] + back[0] * 2, b[1] + back[1] * 2];
    for (const [da, len, sh] of [[18, 11, -0.2], [-6, 14, 0]]) {             // zwei Schweife
      const e = S.chain(st, flowAngle(o, f, 55, 10) - 10 + da, len, 4, 3, dk(mixHex(L.hair, sh)), Math.sin(T * 0.15 + da) * 16);
      S.rect(e[0] - 1, e[1] - 1, 3, 3, tint || '#f3ede0');
    }
  } else if (race.feat === 'monkey' && rid === 'affe') {                    // langer S-Schwanz mit eingerollter Spitze und Quaste
    const b = add(K.hip, K.td, 1), sw = Math.sin(T * 0.09) * 10;
    const m = S.chain([b[0] + back[0] * 2, b[1]], -(70 + sw), 13, 2, 2, dk(sk), -40);
    const e = S.chain(m, -(165 + sw * 0.6), 11, 2, 1, dk(sk), -70);
    S.rect(e[0] - 1, e[1] - 2, 3, 2, dk(mixHex(sk, 0.3))); S.rect(e[0] + 1, e[1] - 1, 2, 2, dk(mixHex(sk, 0.3)));
  } else if (race.feat === 'monkey') {
    const b = add(K.hip, K.td, 1);
    const e = S.chain([b[0] + back[0] * 2, b[1]], -(95 + Math.sin(T * 0.1) * 12), 20, 2, 1, dk(sk), 85);
    S.rect(e[0] - 1, e[1] - 1, 3, 3, dk(mixHex(sk, -0.25)));
  } else if (race.feat === 'tusks') {
    const b = add(K.hip, K.td, 1);
    const e = S.chain([b[0] + back[0] * 2, b[1]], flowAngle(o, f, 30, 10) + 20, 17, 3, 2, dk(sk), 30 + Math.sin(T * 0.12) * 14);
    S.rect(e[0] - 1, e[1] - 1, 3, 3, tint || '#1a1420');
  }
  // Rüstungs-Teile hinter dem Körper: Umhänge, Panzer, Borsten
  if (ART && ART.back) ART.back(A);
  if (AS === 'kutte') S.chain(bk(K.sh, 1), flowAngle(o, f, 25, 8) - 5, 12, 8, 6, dk('#b89a58'), Math.sin(T * 0.12) * 4);       // Strohumhang
  else if (AS === 'nebel') S.chain(bk(K.neck, 1), flowAngle(o, f, 35, 14), 22, 6, 8, dk(cloth), Math.sin(T * 0.15) * 12);    // langer Mantel
  else if (AS === 'maehne') {
    const e = S.chain(bk(K.neck, 1), flowAngle(o, f, 30, 14), 19, 6, 5, dk(cloth), Math.sin(T * 0.18) * 12);                // roter Umhang
    S.rect(e[0] - 2, e[1] - 2, 4, 3, tint || (((T / 6) | 0) % 2 ? '#ff7a2a' : '#ffb347'));
  } else if (AS === 'schuppen') S.seg(bk(add(K.hip, K.td, 4), 3), bk(add(K.hip, K.td, B.torso - 2), 3), 6, 7, dk('#3a5a3a'));  // Kappa-Panzer
  else if (AS === 'schwarte' || AS === 'keiler') for (const d of [5, 8, 11, 14]) {                                            // Borstenkamm
    const p = bk(add(K.hip, K.td, Math.min(d, B.torso)), B.chest / 2 + 1); S.rect(p[0] - 1, p[1] - 1, 2, 3, dk('#1a2a24'));
  }
  S.draw(ctx, x, y, f, tint);

  // 2) hinterer Arm
  S.seg(K.sh, K.eB, B.arm, B.arm, dk(sk)); S.seg(K.eB, K.hB, B.arm, B.arm, dk(STY.fore));
  S.rect(K.hB[0] - 1, K.hB[1] - 1, B.arm, B.arm, dk(sk));
  if (ART && ART.backArm) ART.backArm(A);
  S.draw(ctx, x, y, f, tint);
  // 3) hinteres Bein
  S.seg(K.hip, K.kB, B.thighW, B.thighW, dk(pants)); S.seg(K.kB, K.fB, B.thighW, B.shinW, dk(STY.shin === wrap ? pants : STY.shin));
  S.rect(K.fB[0] - 1, K.fB[1] - 1, B.shinW + 2, 2, dk(STY.foot));
  if (ART && ART.backLeg) ART.backLeg(A);
  S.draw(ctx, x, y, f, tint);
  // 4) wehender Stoff: Zopf, Stirnband-Enden, Gürtelbänder
  S.chain([hx - 2, hy - 3], flowAngle(o, f, 20, 14), 9, 2, 1, L.hair, Math.sin(T * 0.25) * 10);
  if (!helmet) S.chain([hx - 2, hy - 2], flowAngle(o, f, 45, 14) + 8, 7, 1, 1, L.accent, Math.sin(T * 0.3) * 14);
  const belt = add(K.hip, K.td, 1.5);
  S.chain([belt[0] - B.waist / 2, belt[1]], flowAngle(o, f, 8, 12), 10, 2, 1, L.accent, Math.sin(T * 0.2) * 8);
  S.draw(ctx, x, y, f, tint);

  // 5) vorderes Bein, Torso, Rüstung, Kopf
  S.seg(K.hip, K.kF, B.thighW, B.thighW, pants);
  if (STY.shin === wrap) {
    S.seg(K.kF, K.fF, B.thighW, B.shinW, pants);
    S.seg(lp(K.kF, K.fF, 0.55), K.fF, B.shinW, B.shinW, wrap);
  } else {
    S.seg(lp(K.kF, K.fF, 0.15), K.fF, B.shinW + 1, B.shinW, STY.shin);    // nackte Beine / Vogelbeine
    if (STY.band) S.rect(K.fF[0] - 2, K.fF[1] - 3, B.shinW + 2, 1, STY.band);
    stripes(K.kF, K.fF, 2, B.shinW + 1);
  }
  S.rect(K.fF[0] - 1, K.fF[1] - 1, B.shinW + 2, 2, STY.foot);
  if (STY.claw) S.rect(K.fF[0] + B.shinW, K.fF[1], 1, 1, STY.claw);
  // Oberkörper: Gewand, bei Fell-/Tiervölkern mit offener Brust
  S.seg(K.hip, K.neck, B.waist, B.chest, AP.cloth || L.outfit);
  if (armor === 'gewand' && (rid === 'vanara' || rid === 'affe' || rid === 'oniblut' || rid === 'rakshasa')) {
    S.seg(add(K.hip, K.td, 5), K.neck, 2, B.chest - 2, sk);                // offene Weste, Brust sichtbar
    if (rid === 'rakshasa') for (const d of [7, 10, 13]) { const p = add(K.hip, K.td, d); S.rect(p[0] - 1, p[1], 3, 1, STY.stripe); }
  }
  if (rid === 'oniblut' && armor !== 'panzer') {                          // Tigerfell-Lendenschurz der Oni
    S.rect(K.hip[0] - B.waist / 2 - 1, K.hip[1] - 1, B.waist + 2, 5, '#e0a832');
    for (const d of [0, 2]) S.rect(K.hip[0] - B.waist / 2 + d * 2, K.hip[1], 1, 4, '#1a1420');
  }
  if (rid === 'tengu') {                                                  // Federkragen + Bommel (Yamabushi)
    S.rect(K.neck[0] - B.chest / 2, K.neck[1] - 1, B.chest, 2, mixHex(sk, 0.18));
    for (const d of [4, 7]) { const p = add(K.hip, K.td, d); S.rect(p[0] - 1, p[1], 2, 2, L.accent); }
  }
  for (const d of [1, 2]) { const p = add(K.hip, K.td, d); S.rect(p[0] - (B.waist + 1) / 2, p[1] - 0.5, B.waist + 1, 1, L.accent); }
  if (armor === 'lamellen') {
    for (let d = 4; d < B.torso - 1; d += 2) { const p = add(K.hip, K.td, d); S.rect(p[0] - B.chest / 2, p[1], B.chest, 1, d % 4 ? leather : leather2); }
    S.rect(K.hip[0] - B.waist / 2 - 1, K.hip[1] - 1, B.waist + 2, 4, leather);
  } else if (armor === 'panzer' && !(ART && ART.torso)) {
    for (let d = 3; d < B.torso; d += 2) { const p = add(K.hip, K.td, d); S.rect(p[0] - B.chest / 2 - 0.5, p[1] - 1, B.chest + 1, 2, d % 4 === 1 ? mixHex(iron, 0.15) : iron); }
    const tp = add(K.hip, K.td, B.torso - 2); S.rect(tp[0] - B.chest / 2, tp[1], B.chest, 1, gold);
    S.rect(K.hip[0] - B.waist / 2 - 2, K.hip[1] - 1, B.waist + 4, 6, iron);
    S.rect(K.hip[0] - B.waist / 2 - 2, K.hip[1] + 4, B.waist + 4, 1, gold);
  }
  const tp = d => add(K.hip, K.td, d);
  if (AS === 'schuppen') for (let d = 4; d < B.torso - 1; d += 2) { const p = tp(d); for (let i = (d / 2) % 2; i < B.chest - 1; i += 2) S.rect(p[0] - B.chest / 2 + i, p[1], 1, 1, mixHex(cloth, 0.3)); }
  else if (AS === 'kutte') { const p = tp(2); S.rect(p[0] - B.waist / 2 - 1, p[1], B.waist + 2, 1, '#c9a24a'); S.rect(p[0] + B.waist / 2 - 1, p[1] + 1, 2, 4, '#6b4a2e'); }  // Seil + Kürbisflasche
  else if (AS === 'nebel' || AS === 'maehne') S.seg(tp(B.torso - 4), K.neck, B.chest - 1, B.chest + 1, mixHex(cloth, -0.12));         // Kragen
  if (AS === 'maehne') { S.rect(K.neck[0] - B.chest / 2 - 1, K.neck[1] - 1, B.chest + 2, 3, '#ff7a2a'); for (let i = 0; i < B.chest + 2; i += 2) S.rect(K.neck[0] - B.chest / 2 - 1 + i, K.neck[1] - 3 + (i % 4 ? 1 : 0), 1, 2, '#ffb347'); }
  else if (AS === 'gurte') { const a = tp(3), b = tp(B.torso - 1); S.seg([a[0] - B.waist / 2, a[1]], [b[0] + B.chest / 2 - 1, b[1]], 1, 1, '#2a1a10'); S.rect(a[0] - 1, a[1] - 3, 2, 2, gold); S.rect(K.hip[0] + B.waist / 2 - 1, K.hip[1], 3, 3, '#4a2e1a'); }
  else if (AS === 'fell') { S.rect(K.neck[0] - B.chest / 2 - 1, K.neck[1] - 1, B.chest + 2, 3, '#f3e9c0'); for (let i = 0; i < B.chest + 2; i += 3) S.rect(K.neck[0] - B.chest / 2 - 1 + i, K.neck[1] + 2, 1, 1, '#f3e9c0'); }
  else if (AS === 'keiler') { const p = tp(B.torso - 3); S.rect(p[0] - 2, p[1], 4, 3, leather2); S.rect(p[0] - 1, p[1] + 1, 1, 1, '#1a1420'); S.rect(p[0] + 1, p[1] + 1, 1, 1, '#1a1420'); }   // Keilerkopf-Brustplatte
  else if (AS === 'kabuto') for (let d = 4; d < B.torso; d += 4) { const p = tp(d); S.rect(p[0] - 1, p[1] - 1, 2, 1, gold); }         // Schnürung
  else if (AS === 'affenkoenig') for (let d = 4; d < B.torso - 1; d += 2) { const p = tp(d); for (let i = (d / 2) % 2; i < B.chest - 1; i += 2) S.rect(p[0] - B.chest / 2 + i, p[1], 1, 1, gold); }   // goldenes Kettenhemd
  else if (AS === 'onihelm') { const p = tp(B.torso - 4); S.rect(p[0] - 2, p[1], 4, 2, gold); S.rect(p[0] - 1, p[1] + 2, 2, 1, gold); }
  if (rid === 'affe' && armor === 'gewand') S.seg(tp(3), tp(B.torso - 2), 2, 3, mixHex(sk, 0.35));    // helle Bauchfell-Brust
  if (ART && ART.torso) ART.torso(A);
  S.seg(K.neck, add(K.neck, K.hd, 1.5), B.arm, B.arm, sk);
  S.rect(hx - 2, hy - 3, hw, B.headH, sk);
  // Kopf je Volk (vor dem Haar, damit Ohren/Hörner/Kamm darüber liegen)
  const face = hx + hw - 2;                                // vordere Gesichtskante
  if (rid === 'tengu') {
    S.rect(face, hy - 1, 3, 2, '#e8b43a'); S.rect(face + 2, hy, 2, 1, '#b07a20');         // Krähenschnabel
    S.rect(face, hy + 1, 2, 1, '#b07a20');
  } else if (rid === 'kitsune') {
    S.rect(face, hy, 2, 2, mixHex(sk, 0.35));                                               // schmale Schnauze
  } else if (rid === 'vanara') {
    S.rect(hx, hy - 1, hw - 1, B.headH - 1, mixHex(sk, 0.45));                             // helles Affengesicht
    S.rect(face, hy + 1, 2, 2, mixHex(sk, 0.35));                                           // Schnauze
    S.rect(hx - 3, hy - 1, 2, 3, mixHex(sk, -0.15));                                        // runde Seitenohren
  } else if (rid === 'affe') {                                                              // Steinaffe: Herzgesicht im Fellkragen
    const fc = '#f0c49a', ruff = mixHex(sk, 0.22);
    S.rect(hx - 4, hy - 2, 3, 6, ruff); S.rect(hx - 6, hy, 3, 3, ruff); S.rect(hx - 5, hy + 3, 2, 2, mixHex(sk, 0.1));   // Backenbart nach hinten
    S.rect(hx - 1, hy + 3, 4, 2, ruff);                                                     // Kinnfell
    S.rect(hx, hy - 2, hw - 2, 3, fc); S.rect(hx + 1, hy + 1, hw - 2, 2, fc);                // Herzform
    S.rect(face, hy, 2, 3, mixHex(fc, 0.15)); S.rect(face + 1, hy + 1, 1, 1, '#3a2418');    // vorstehende Schnauze, Nasenloch
    S.rect(hx, hy - 2, hw - 1, 1, mixHex(sk, -0.25));                                       // schwere Brauen
    S.rect(hx - 1, hy, 1, 2, '#d8907a');                                                    // kleines tief sitzendes Ohr
  } else if (rid === 'oniblut') {
    S.rect(hx - 2, hy - 3, hw, 2, mixHex(sk, -0.18));                                       // schwere Stirn
  } else if (rid === 'rakshasa') {
    S.rect(face, hy + 1, 2, 2, mixHex(sk, 0.4));                                            // Tigerschnauze, hell
    S.rect(hx - 3, hy - 2, 2, 4, mixHex(sk, 0.25));                                         // Backenbart
  }
  const artHead = !!(ART && ART.head && ART.head(A) !== false);
  if (artHead) { /* eigene Kopfbedeckung (kunst.js) */ }
  else if (helmet && AS === 'kabuto') {                                       // Samurai-Kabuto: breiter Nackenschutz, goldene Hörner
    S.rect(hx - 3, hy - 6, hw + 2, 4, iron); S.rect(hx - 6, hy - 3, 5, 3, iron); S.rect(hx - 7, hy, 4, 2, mixHex(iron, 0.15));
    S.rect(hx - 3, hy - 3, hw + 2, 1, gold);
    S.rect(hx + 1, hy - 7, 2, 1, gold); S.rect(hx, hy - 9, 1, 2, gold); S.rect(hx - 1, hy - 11, 1, 2, gold); S.rect(hx + 3, hy - 9, 1, 2, gold); S.rect(hx + 4, hy - 11, 1, 2, gold);
  } else if (helmet && AS === 'onihelm') {                                    // Oni-Helm mit großen Hörnern
    S.rect(hx - 3, hy - 5, hw + 2, 3, iron); S.rect(hx - 4, hy - 3, 2, 5, iron); S.rect(hx - 3, hy - 3, hw + 2, 1, gold);
    S.rect(hx + 2, hy - 8, 2, 3, ivory); S.rect(hx + 3, hy - 11, 2, 3, ivory); S.rect(hx + 4, hy - 13, 1, 2, ivory);
    S.rect(hx - 3, hy - 8, 2, 3, ivory); S.rect(hx - 4, hy - 11, 2, 3, ivory); S.rect(hx - 5, hy - 12, 1, 1, ivory);
  } else if (helmet && AS === 'schwarte') {                                   // runder Keilerhelm mit Ohren und Borsten
    S.rect(hx - 3, hy - 6, hw + 2, 4, iron); S.rect(hx - 4, hy - 4, 2, 6, iron); S.rect(hx - 3, hy - 3, hw + 2, 1, gold);
    S.rect(hx - 2, hy - 8, 2, 2, iron); S.rect(hx + 3, hy - 8, 2, 2, iron);
    for (let i = 0; i < 4; i++) S.rect(hx - 4 + i, hy - 7 - (i % 2), 1, 2, '#1a2a24');
  } else if (helmet && AS === 'affenkoenig') {                                // Phönixfederkappe: goldene Kappe, zwei lange Fasanenfedern
    S.rect(hx - 3, hy - 5, hw + 2, 3, gold); S.rect(hx - 4, hy - 3, 2, 3, iron); S.rect(hx - 3, hy - 3, hw + 2, 1, '#c8372d');
    S.rect(hx + 1, hy - 6, 2, 1, '#c8372d');
    for (const [o, c] of [[0, '#d8402a'], [2, '#ff7a2a']]) {
      S.rect(hx + 1 + o, hy - 8, 1, 2, c); S.rect(hx + o, hy - 10, 1, 2, c); S.rect(hx - 1 + o, hy - 12, 1, 2, c);
      S.rect(hx - 3 + o, hy - 13, 2, 1, c); S.rect(hx - 5 + o, hy - 14, 2, 1, c); S.rect(hx - 8 + o, hy - 14, 3, 1, c); S.rect(hx - 10 + o, hy - 13, 2, 1, '#ffd36b');
    }
  } else if (helmet) {
    S.rect(hx - 3, hy - 5, hw + 2, 3, iron); S.rect(hx - 4, hy - 3, 2, 4, iron);
    S.rect(hx, hy - 8, 1, 3, gold); S.rect(hx + 2, hy - 7, 1, 2, gold);
  } else if (rid === 'tengu') {
    S.rect(hx - 3, hy - 4, hw, 2, L.hair); S.rect(hx - 5, hy - 6, 4, 2, L.hair);              // Federkamm nach hinten
    S.rect(hx - 6, hy - 8, 3, 2, mixHex(L.hair, 0.2));
    S.rect(hx, hy - 6, 3, 2, '#1a1420'); S.rect(hx + 1, hy - 7, 1, 1, '#1a1420');            // Tokin-Kappe
  } else if (rid === 'oniblut' || rid === 'rakshasa') {
    S.rect(hx - 4, hy - 5, hw + 2, 3, L.hair); S.rect(hx - 5, hy - 3, 3, 8, L.hair);          // wilde Mähne
    S.rect(hx - 6, hy, 2, 5, mixHex(L.hair, -0.15));
  } else if (rid === 'affe') {                                                              // wilde, nach hinten gekämmte Fellspitzen
    const lt = mixHex(sk, 0.15);
    S.rect(hx - 3, hy - 4, hw + 1, 2, sk);
    S.rect(hx + 2, hy - 6, 2, 2, lt); S.rect(hx, hy - 7, 2, 3, lt); S.rect(hx - 2, hy - 7, 2, 2, sk); S.rect(hx - 4, hy - 6, 2, 2, sk);
    S.rect(hx - 6, hy - 5, 2, 2, mixHex(sk, -0.1)); S.rect(hx - 1, hy - 9, 1, 2, lt); S.rect(hx - 4, hy - 8, 1, 2, sk);
  } else if (rid === 'vanara') {
    S.rect(hx - 2, hy - 5, hw, 2, L.hair); S.rect(hx - 2, hy - 4, hw, 1, gold);               // Fellschopf + goldener Stirnreif
    S.rect(hx, hy - 7, 2, 2, gold);
  } else {
    S.rect(hx - 3, hy - 4, hw + 1, 2, L.hair); S.rect(hx - 3, hy - 3, 2, 4, L.hair);
    S.rect(hx - 2, hy - 6, 3, 2, L.hair);
    if (rid === 'mensch') { S.rect(hx - 4, hy - 7, 3, 2, L.hair); S.rect(hx - 4, hy - 8, 2, 1, L.accent); }   // Haarknoten
    S.rect(hx - 2, hy - 2, hw, 1, L.accent);
  }
  if (rid === 'kitsune') {                                                                  // große Fuchsohren
    S.rect(hx - 2, hy - 8, 3, 4, L.hair); S.rect(hx - 1, hy - 10, 1, 2, L.hair); S.rect(hx - 1, hy - 7, 1, 2, '#f3ede0');
    S.rect(hx + 2, hy - 7, 3, 3, mixHex(L.hair, 0.12)); S.rect(hx + 3, hy - 9, 1, 2, mixHex(L.hair, 0.12));
  }
  if (rid === 'oniblut') {                                                                  // zwei gebogene Hörner
    S.rect(hx + 1, hy - 8, 2, 3, ivory); S.rect(hx + 2, hy - 10, 2, 2, ivory); S.rect(hx + 3, hy - 11, 1, 1, ivory);
    S.rect(hx - 3, hy - 7, 2, 2, mixHex(ivory, -0.2)); S.rect(hx - 4, hy - 9, 1, 2, mixHex(ivory, -0.2));
  }
  if (rid === 'rakshasa') {                                                                 // runde Tigerohren
    S.rect(hx - 1, hy - 6, 2, 2, sk); S.rect(hx + 2, hy - 6, 2, 2, sk);
    S.rect(hx - 1, hy - 5, 1, 1, '#1a1420'); S.rect(hx + 3, hy - 5, 1, 1, '#1a1420');
  }
  if (ART && ART.crown) ART.crown(A);
  if (AS === 'kutte') {                                                       // Strohhut (Kasa)
    S.rect(hx - 7, hy - 5, hw + 11, 2, '#c8a860'); S.rect(hx - 4, hy - 7, hw + 5, 2, '#b89a58'); S.rect(hx - 1, hy - 9, hw - 1, 2, '#c8a860');
    S.rect(hx - 7, hy - 4, hw + 11, 1, '#8a6a3a');
  } else if (AS === 'nebel') {                                                // Kapuze
    S.rect(hx - 4, hy - 6, hw + 3, 3, cloth); S.rect(hx - 5, hy - 4, 3, 8, cloth); S.rect(hx - 4, hy - 7, hw, 1, mixHex(cloth, 0.15));
  } else if (AS === 'keiler') {                                               // Borstenkamm auf dem Kopf
    for (let i = 0; i < 5; i++) S.rect(hx - 3 + i, hy - 7 - (i % 2), 1, 3, '#1a2a24');
  } else if (AS === 'fell') {                                                 // Stirnband mit Donnerzeichen
    S.rect(hx - 3, hy - 3, hw + 1, 1, leather); S.rect(hx + 1, hy - 5, 1, 2, leather2); S.rect(hx + 2, hy - 4, 1, 1, leather2);
  }
  S.draw(ctx, x, y, f, tint);
  if (!tint) {
    // Augen: Tiervölker mit leuchtenden Augen
    const eye = { affe: '#ffd23a', tengu: '#ffd23a', kitsune: '#ffb030', rakshasa: '#ffe066', oniblut: '#fff2a0' }[rid] || '#140c18';
    px(ctx, x, y, f, hx + hw - 4, hy - 1, 1, 1, eye);
    if (!armor || armor === 'gewand') px(ctx, x, y, f, K.neck[0] - 1, K.neck[1] + 1, 2, 2, sk);
    if (rid === 'kitsune') { px(ctx, x, y, f, hx + hw - 5, hy + 1, 2, 1, '#d9473b'); px(ctx, x, y, f, hx + hw - 4, hy - 3, 1, 1, '#d9473b'); }   // rote Fuchsmale
    if (rid === 'oniblut') { px(ctx, x, y, f, face, hy + 2, 1, 1, ivory); px(ctx, x, y, f, face - 2, hy + 2, 1, 1, ivory); }               // Hauer unten
    if (rid === 'rakshasa') {
      px(ctx, x, y, f, face - 1, hy + 2, 1, 2, ivory); px(ctx, x, y, f, face + 1, hy + 2, 1, 2, ivory);                                // Reißzähne
      for (const [dx, dy] of [[0, -3], [-2, -2], [1, 1]]) px(ctx, x, y, f, hx + dx, hy + dy, 2, 1, '#1a1420');                           // Gesichtsstreifen
      px(ctx, x, y, f, hx - 1, hy + 2, 1, 1, gold);                                                                                    // Ohrring
    }
    if (rid === 'vanara') px(ctx, x, y, f, face - 1, hy + 2, 2, 1, mixHex(sk, -0.3));       // Mund
    if (rid === 'affe') { px(ctx, x, y, f, face - 1, hy + 2, 2, 1, '#8a3a3a'); px(ctx, x, y, f, hx + hw - 4, hy - 2, 2, 1, '#c8372d'); }   // Mund, roter Lidschatten
  }

  // 6) vorderer Arm mit Waffe und Schulterstück
  S.seg(K.sh, K.eF, B.arm, B.arm, sk); S.seg(K.eF, K.hF, B.arm, B.arm, STY.fore);
  stripes(K.sh, K.eF, 1, B.arm + 1); stripes(K.eF, K.hF, 1, B.arm + 1);
  if (STY.band) S.rect(K.hF[0] - 2, K.hF[1] - 3, B.arm + 2, 2, STY.band);                  // Eisenreif am Handgelenk
  if (rid === 'vanara' || rid === 'rakshasa') S.rect(K.eF[0] - 1, K.eF[1] - 3, B.arm + 1, 1, gold);   // goldener Armreif
  if (rid === 'affe') {                                                                     // Fellbüschel am Ellbogen
    const lt = mixHex(sk, 0.2);
    S.rect(K.eF[0] - 2, K.eF[1], 2, 2, lt); S.rect(K.eF[0] - 3, K.eF[1] + 1, 1, 2, sk);
  }
  const tip = weaponStamps(S, K.eF, K.hF, weapon, tint, WP.pal);
  o.tip = [f > 0 ? x + tip[0] : x - tip[0], y + tip[1]];
  S.rect(K.hF[0] - 1, K.hF[1] - 1, B.arm + 1, B.arm + 1, sk);
  if (STY.claw) S.rect(K.hF[0] + B.arm, K.hF[1], 1, 1, STY.claw);
  if (ART && ART.shoulder) ART.shoulder(A);
  else if (AS === 'fell') { S.rect(K.sh[0] - 3, K.sh[1] - 2, 6, 4, leather); S.rect(K.sh[0] - 1, K.sh[1] - 1, 1, 1, leather2); S.rect(K.sh[0], K.sh[1], 1, 1, leather2); S.rect(K.sh[0] + 1, K.sh[1] + 1, 1, 1, leather2); }
  else if (AS === 'keiler') { S.rect(K.sh[0] - 3, K.sh[1] - 2, 6, 4, leather); S.rect(K.sh[0] + 1, K.sh[1] - 5, 2, 4, ivory); S.rect(K.sh[0], K.sh[1] - 7, 2, 2, ivory); S.rect(K.sh[0] - 3, K.sh[1] - 4, 2, 3, ivory); S.rect(K.sh[0] - 3, K.sh[1] - 2, 6, 1, leather2); }
  else if (AS === 'gurte') { S.rect(K.sh[0] - 2, K.sh[1] - 1, 4, 3, leather); S.rect(K.sh[0] - 2, K.sh[1] + 1, 4, 1, '#2a1a10'); }
  else if (AS === 'kabuto') { S.rect(K.sh[0] - 4, K.sh[1] - 2, 7, 8, iron); for (const dy of [0, 3, 6]) S.rect(K.sh[0] - 4, K.sh[1] - 2 + dy, 7, 1, gold); }   // große Sode-Platten
  else if (AS === 'onihelm') { S.rect(K.sh[0] - 3, K.sh[1] - 2, 6, 5, iron); S.rect(K.sh[0] - 3, K.sh[1] - 2, 6, 1, gold); for (const dx of [-3, 0, 2]) S.rect(K.sh[0] + dx, K.sh[1] - 4, 1, 2, ivory); }
  else if (AS === 'schwarte') { S.rect(K.sh[0] - 4, K.sh[1] - 3, 8, 6, iron); S.rect(K.sh[0] - 3, K.sh[1] - 4, 6, 1, iron); S.rect(K.sh[0] - 4, K.sh[1] + 2, 8, 1, gold); }
  else if (armor === 'lamellen') S.rect(K.sh[0] - 2, K.sh[1] - 1, 4, 3, leather);
  else if (armor === 'panzer') { S.rect(K.sh[0] - 3, K.sh[1] - 2, 6, 5, iron); S.rect(K.sh[0] - 3, K.sh[1] - 2, 6, 1, gold); }
  S.draw(ctx, x, y, f, tint);
  if (ART && ART.fx && !tint) ART.fx(A);
}

// ============================================================
//  ONI: großer, muskulöser Dämon mit Kanabō (~54 px)
// ============================================================
const ONI_B = { th: 12, sh: 12, torso: 18, shDrop: 3, neck: 1, headH: 9, ua: 10, fa: 10 };
const ONI_POSES = {
  idle:  pose(6, [10, 30], [25, 60], [-12, -4], [12, 4]),
  wind:  pose(-12, [-30, 10], [165, 205], [-22, -12], [22, 8], -5),
  swing: pose(22, [-40, -15], [95, 100], [-30, -20], [30, 10], 5),
  rec:   pose(28, [-30, -10], [50, 30], [-28, -22], [32, 12], 10),
  hurt:  pose(-18, [-50, -20], [-20, 20], [-10, -5], [15, 15], -10),
  charge: pose(45, [-70, -40], [60, 80], [-50, -40], [40, -10], 10),
  roar:  pose(-22, [-120, -150], [130, 160], [-24, -10], [24, 10], -15),
  kneel: pose(30, [-10, 20], [10, 40], [40, -80], [70, -40], 10),
};
// Oni-Varianten: k = Dicke-Faktor, B = Körpermaße, Farben, Keulenlänge
const ONI_V = {
  oni:   { B: ONI_B, k: 1, skin: '#b8352a', cloth: '#d99a2b', mane: '#2a1a2a', horn: '#efe3c4', iron: '#46404f', club: 24 },
  gaki:  { B: { th: 7, sh: 7, torso: 11, shDrop: 2, neck: 1, headH: 6, ua: 6, fa: 6 }, k: 0.62,
           skin: '#4f6fa8', cloth: '#6b4a2e', mane: '#1a1420', horn: '#efe3c4', iron: '#5a4a3a', club: 13 },
  boss:  { B: { th: 15, sh: 15, torso: 23, shDrop: 4, neck: 1, headH: 11, ua: 13, fa: 13 }, k: 1.3,
           skin: '#3a3f6e', cloth: '#a3282b', mane: '#e8e0d0', horn: '#ffd36b', iron: '#2a2630', club: 34, armor: '#c9a24a', spikes: true },
  // Höllenwächter: Gozu (Ochsenkopf, dunkelbraun, große Hörner) und Mezu (Pferdegesicht, grau, weiße Mähne)
  gozu:  { B: ONI_B, k: 1.08, skin: '#5a3a2a', cloth: '#7a1a1a', mane: '#1a1010', horn: '#d8c8a0', iron: '#2a2630', club: 28 },
  mezu:  { B: ONI_B, k: 1.05, skin: '#8a8a92', cloth: '#3a2a4a', mane: '#e8e0d0', horn: '#6a6a72', iron: '#2a2630', club: 28 },
};
function drawOni(ctx, x, y, f, R, o = {}, V = ONI_V.oni) {
  const K = solveRig(R, V.B, o.grounded !== false), S = _S, tint = o.tint;
  const { skin, cloth, mane, horn, iron } = V, k = V.k, n = v => Math.max(1, Math.round(v * k));
  const dk = c => tint || mixHex(c, -0.3);
  S.seg(K.sh, K.eB, n(4), n(4), dk(skin)); S.seg(K.eB, K.hB, n(4), n(3), dk(skin));
  S.draw(ctx, x, y, f, tint);
  S.seg(K.hip, K.kB, n(5), n(5), dk(skin)); S.seg(K.kB, K.fB, n(5), n(4), dk(skin));
  S.rect(K.fB[0] - 2, K.fB[1] - 1, n(6), 2, dk('#3a2420'));
  S.draw(ctx, x, y, f, tint);
  const hx = K.head[0], hy = K.head[1];
  S.chain([hx - 3, hy - 3], flowAngle(o, f, 30, 10), n(12), n(5), 2, mane, Math.sin((o.t || 0) * 0.15) * 8);
  if (V.armor) S.chain([K.neck[0] - 2, K.neck[1] + 2], flowAngle(o, f, 10, 8), 18, 4, 2, cloth, Math.sin((o.t || 0) * 0.1) * 6);  // Umhang
  S.draw(ctx, x, y, f, tint);
  S.seg(K.hip, K.kF, n(5), n(5), skin); S.seg(K.kF, K.fF, n(5), n(4), skin);
  S.rect(K.fF[0] - 2, K.fF[1] - 1, n(6), 2, '#3a2420');
  S.seg(K.hip, K.neck, n(9), n(13), skin);
  S.rect(K.hip[0] - n(6), K.hip[1] - n(3), n(12), n(7), cloth);
  if (V.armor) {    // goldene Brustplatte und Schulterschutz
    for (let d = 4; d < V.B.torso - 2; d += 3) { const p = K.add(K.hip, K.td, d); S.rect(p[0] - n(6), p[1], n(12), 2, d % 2 ? V.armor : mixHex(V.armor, -0.25)); }
    S.rect(K.sh[0] - 4, K.sh[1] - 3, 9, 6, V.armor);
  }
  const hw = n(8), hh = n(9);
  S.rect(hx - hw / 2, hy - 4, hw, hh, skin);
  S.rect(hx - 3, hy + hh - 6, hw - 1, 2, skin);
  S.rect(hx - hw / 2 - 1, hy - 6, hw + 1, 3, mane);
  S.rect(hx - hw / 2 - 1, hy - 4, 2, n(6), mane);
  S.rect(hx - 3, hy - 6 - n(3), 2, n(3), horn); S.rect(hx + 2, hy - 6 - n(3), 2, n(3), horn);
  if (V.armor) { S.rect(hx - 1, hy - 6 - n(5), 2, n(5), horn); }
  S.draw(ctx, x, y, f, tint);
  if (!tint) {
    for (let i = -n(5); i <= n(4); i += 3) px(ctx, x, y, f, K.hip[0] + i, K.hip[1] - 2, 1, n(6), '#2a1a1a');
    px(ctx, x, y, f, hx + 1, hy - 2, 2, 1, V.armor ? '#ff4a3a' : '#ffe27a');
    px(ctx, x, y, f, hx + hw / 2 - 1, hy + hh - 6, 1, 2, horn);
    if (!V.armor) px(ctx, x, y, f, K.neck[0] - 3, K.neck[1] + 4, n(6), 1, mixHex(skin, -0.25));   // Brustlinie
  }
  // vorderer Arm + Keule
  S.seg(K.sh, K.eF, n(4), n(4), skin); S.seg(K.eF, K.hF, n(4), n(4), skin);
  const dx = K.hF[0] - K.eF[0], dy = K.hF[1] - K.eF[1], l = Math.hypot(dx, dy) || 1;
  const cd = [dx / l, dy / l];
  S.seg([K.hF[0] - cd[0] * 3, K.hF[1] - cd[1] * 3], [K.hF[0] + cd[0] * V.club, K.hF[1] + cd[1] * V.club], n(3), n(6), tint || iron);
  S.rect(K.hF[0] - 2, K.hF[1] - 2, n(4), n(4), skin);
  S.draw(ctx, x, y, f, tint);
  if (!tint) for (let i = 10; i <= V.club - 2; i += 6) px(ctx, x, y, f, K.hF[0] + cd[0] * i, K.hF[1] + cd[1] * i, V.spikes ? 2 : 1, V.spikes ? 2 : 1, V.spikes ? '#c9a24a' : '#9a94a8');
}

// ============================================================
//  KAPPA: gebückter Flussgeist mit Panzer und Wasserschale (~26 px)
// ============================================================
const KAPPA_B = { th: 6, sh: 7, torso: 10, shDrop: 2, neck: 1, headH: 6, ua: 5, fa: 6 };
const KAPPA_POSES = {
  idle:   pose(30, [20, 60], [35, 70], [-5, -35], [25, -15], -25),
  hop:    pose(35, [-60, -20], [-40, -10], [10, -40], [40, 0], -25),
  crouch: pose(55, [10, 30], [20, 40], [55, -70], [70, -50], -45),
  lunge:  pose(80, [85, 95], [95, 100], [-60, -70], [-40, -50], -70),
  hurt:   pose(-10, [-80, -40], [-50, -20], [-10, -20], [20, 10], 10),
};
function drawKappa(ctx, x, y, f, R, o = {}) {
  const K = solveRig(R, KAPPA_B, o.grounded !== false), S = _S, tint = o.tint, add = K.add;
  const g = '#4d9a4a', shell = '#6b6a34', belly = '#c9c77a', plate = '#d4ece4', beak = '#e1b448';
  const dk = c => tint || mixHex(c, -0.3);
  S.seg(K.sh, K.eB, 2, 2, dk(g)); S.seg(K.eB, K.hB, 2, 2, dk(g));
  S.draw(ctx, x, y, f, tint);
  S.seg(K.hip, K.kB, 2, 2, dk(g)); S.seg(K.kB, K.fB, 2, 2, dk(g));
  S.rect(K.fB[0] - 1, K.fB[1] - 1, 4, 1, dk(g));
  const nb = [-Math.cos(R.t * DEG), -Math.sin(R.t * DEG)];   // Richtung "Rücken"
  S.seg([K.hip[0] + nb[0] * 3 + K.td[0], K.hip[1] + nb[1] * 3 + K.td[1]], add([K.hip[0] + nb[0] * 3, K.hip[1] + nb[1] * 3], K.td, 9), 6, 7, dk(shell));
  S.draw(ctx, x, y, f, tint);
  S.seg(K.hip, K.kF, 2, 2, g); S.seg(K.kF, K.fF, 2, 2, g);
  S.rect(K.fF[0] - 1, K.fF[1] - 1, 4, 1, g);
  S.seg(K.hip, K.neck, 5, 6, g);
  S.seg([K.hip[0] - nb[0] * 2, K.hip[1] - nb[1] * 2], add([K.hip[0] - nb[0] * 2, K.hip[1] - nb[1] * 2], K.td, 8), 2, 2, belly);
  const hx = K.head[0], hy = K.head[1];
  S.rect(hx - 3, hy - 3, 6, 5, g);
  S.rect(hx - 3, hy - 5, 6, 2, plate);
  S.rect(hx - 4, hy - 3, 1, 4, '#2f5d3a');
  S.rect(hx + 3, hy, 3, 2, beak);
  S.draw(ctx, x, y, f, tint);
  if (!tint) px(ctx, x, y, f, hx + 1, hy - 2, 1, 1, '#140c18');
  S.seg(K.sh, K.eF, 2, 2, g); S.seg(K.eF, K.hF, 2, 2, g);
  S.rect(K.hF[0] - 1, K.hF[1] - 1, 2, 2, g);
  S.draw(ctx, x, y, f, tint);
}
