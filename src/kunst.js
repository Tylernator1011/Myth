'use strict';
// ============================================================
//  Kunst: eigene Zeichnungen für besondere Rüstungen und Waffen,
//  dazu die Cut-ins (Bild-Einblendungen) beim Auftritt eines Bosses.
//
//  HERO_ART[stil] bekommt einen Kontext A aus drawHero (rig.js) und
//  stempelt seine Teile in die passenden Ebenen:
//    back (hinter allem) · backArm · backLeg · torso · head · crown · shoulder · fx (direkt, ohne Stempel)
// ============================================================

// Kurve aus vielen kurzen Stücken: Federn, Seidenbänder, Quasten
//   a0 Startwinkel (0 = nach unten, 180 = nach oben, negativ = nach hinten), da Krümmung je Stück
function artCurve(S, p, a0, da, n, seg, w0, w1, col) {
  let a = a0, x = p[0], y = p[1];
  const pts = [];
  for (let i = 0; i < n; i++) {
    const nx = x + Math.sin(a * DEG) * seg, ny = y + Math.cos(a * DEG) * seg;
    const k = i / Math.max(1, n - 1), w = Math.max(1, Math.round(w0 + (w1 - w0) * k));
    S.seg([x, y], [nx, ny], w, w, typeof col === 'function' ? col(i, k) : col);
    pts.push([nx, ny]); x = nx; y = ny; a += da;
  }
  return pts;
}
// Lokale Rig-Koordinate -> Bildschirm (für Glanzlichter in fx)
const artPt = (A, lx, ly) => [A.f > 0 ? A.x + lx : A.x - lx, A.y + ly];
const artPx = (A, lx, ly, w, h, col) => { const [sx, sy] = artPt(A, lx, ly); A.ctx.fillStyle = col; A.ctx.fillRect(Math.round(A.f > 0 ? sx : sx - w + 1), Math.round(sy), w, h); };

// ------------------------------------------------------------
//  Rüstungen des Affenkönigs: ein Bauplan, mehrere Paletten
// ------------------------------------------------------------
//  P: g1 hell, g2 mittel, g3 dunkel, g4 tief (Metall) · r1/r2 Seide · jade Edelstein
//     feather [dunkles Band, helles Band, Spitze] · fLen Federlänge · cape · aura
function monkeyArmor(P) {
  const feather = (A, base, ph, len, lean) => {
    const { S, o, T, f, dk } = A;
    const vxf = (o.vx || 0) * f, sway = Math.sin(T * 0.07 + ph) * 7 + Math.sin(T * 0.19 + ph) * 2;
    const a0 = -168 + lean + sway * 0.4 + Math.min(4, Math.max(0, vxf)) * 4 + (o.vy || 0) * 3;
    const n = Math.round(len / 2), da = (70 + sway) / n;
    const [b1, b2, tip] = P.feather;
    const pts = artCurve(S, base, a0, da, n, 2, 2, 1, (i, k) => dk(k > 0.86 ? tip : (i % 3 === 0 ? b1 : b2)));
    // Pfauenauge nahe der Wurzel
    const e = pts[Math.min(2, pts.length - 1)];
    S.rect(e[0] - 1, e[1] - 1, 2, 2, dk(P.eye[0])); S.rect(e[0], e[1], 1, 1, dk(P.eye[1]));
    return pts;
  };
  return {
    back(A) {
      const { S, K, B, o, T, f, dk, bk, add } = A;
      // langer Umhang mit Goldsaum
      const flow = flowAngle(o, f, P.cape ? 22 : 14, 10), w = Math.sin(T * 0.13) * 8;
      const cl = P.cape ? 24 : 17;
      let e = S.chain(bk(K.sh, 2), flow - 4, cl, 6, 9, dk(P.r2), w);
      S.chain(bk(K.sh, 1), flow + 2, cl - 3, 5, 7, dk(P.r1), w * 0.8);
      S.rect(e[0] - 4, e[1] - 1, 8, 2, dk(P.g2)); S.rect(e[0] - 3, e[1] + 1, 6, 1, dk(P.g3));
      // schwebendes Seidenband (Pibo) im Bogen über den Schultern
      const rb = bk(K.sh, 3), rw = Math.sin(T * 0.06) * 10;
      artCurve(S, rb, -150 + rw * 0.3, 11 + rw * 0.15, 12, 2, 2, 1, dk(P.r1));
      artCurve(S, add(K.hip, K.td, 2), flow + 30, -6 + Math.sin(T * 0.11) * 3, 7, 2, 1, 1, dk(P.r1));
      // zwei lange Fasanenfedern an der Krone
      if (!P.noFeather) {
        feather(A, [A.hx - 1, A.hy - 7], 0, P.fLen, 0);
        feather(A, [A.hx + 1, A.hy - 7], 1.7, P.fLen - 6, 26);
      }
      if (P.back) P.back(A, P);
    },
    backArm(A) {
      const { S, K, dk, lp } = A;
      S.seg(lp(K.eB, K.hB, 0.2), lp(K.eB, K.hB, 0.85), 3, 3, dk(P.g3));
      S.seg(K.sh, lp(K.sh, K.eB, 0.6), 4, 3, dk(P.g3));
    },
    backLeg(A) {
      const { S, K, B, dk, lp } = A;
      S.seg(K.hip, lp(K.hip, K.kB, 0.8), B.thighW + 2, B.thighW + 3, dk(P.g3));               // hintere Beinplatte
      S.seg(lp(K.kB, K.fB, 0.45), K.fB, B.shinW + 2, B.shinW + 2, dk(P.boot));               // Wolkenstiefel
      S.rect(K.fB[0] - 1, K.fB[1] - 1, B.shinW + 3, 2, dk(P.g3));
    },
    torso(A) {
      const { S, K, B, T, lp, add, dk } = A;
      const tp = d => add(K.hip, K.td, d);
      S.seg(K.hip, K.neck, B.waist + 1, B.chest + 1, P.g4);
      // Schuppenreihen: jede Schuppe mit Glanzkante
      for (let d = 3; d < B.torso - 1; d += 2) {
        const p = tp(d), wd = Math.round(B.waist + (B.chest - B.waist) * d / B.torso) + 1;
        for (let i = (d >> 1) % 2; i < wd; i += 2) {
          S.rect(p[0] - wd / 2 + i, p[1], 2, 2, P.g2);
          S.rect(p[0] - wd / 2 + i, p[1], 1, 1, P.g1);
        }
      }
      // Brustspiegel mit Seidenkordeln
      const m = tp(B.torso - 5);
      S.seg(tp(B.torso - 1).map((v, i) => i ? v : v - B.chest / 2), m, 1, 1, P.r1);
      S.seg(tp(B.torso - 1).map((v, i) => i ? v : v + B.chest / 2), m, 1, 1, P.r1);
      S.rect(m[0] - 2, m[1] - 2, 5, 5, P.g3); S.rect(m[0] - 1, m[1] - 1, 3, 3, P.mirror); S.rect(m[0] - 1, m[1] - 1, 1, 1, '#ffffff');
      // Kragen
      S.rect(K.neck[0] - B.chest / 2 - 1, K.neck[1] - 1, B.chest + 2, 2, P.g1);
      S.rect(K.neck[0] - B.chest / 2 - 1, K.neck[1] + 1, B.chest + 2, 1, P.g3);
      // Gürtel mit Löwenkopf
      const b = tp(2);
      S.rect(b[0] - B.waist / 2 - 2, b[1] - 1, B.waist + 4, 3, P.g4);
      S.rect(b[0] - 2, b[1] - 2, 5, 5, P.g2); S.rect(b[0] - 1, b[1] - 2, 3, 1, P.g1);
      S.rect(b[0] - 1, b[1] - 1, 1, 1, P.g4); S.rect(b[0] + 1, b[1] - 1, 1, 1, P.g4); S.rect(b[0], b[1] + 1, 1, 1, P.r1);
      // Beinplatten (Tassets) über dem vorderen Oberschenkel
      const t0 = K.hip, t1 = lp(K.hip, K.kF, 0.82);
      S.seg(t0, t1, B.thighW + 2, B.thighW + 3, P.g3);
      for (const k of [0.25, 0.5, 0.75]) { const q = lp(t0, t1, k); S.rect(q[0] - (B.thighW + 2) / 2, q[1], B.thighW + 3, 1, P.g1); }
      // Seidenschurz zwischen den Beinen
      const sw = Math.sin(T * 0.12) * 1.5;
      S.seg([K.hip[0] + 1, K.hip[1] + 1], [K.hip[0] + 1 + sw, K.hip[1] + 9], 3, 2, P.r1);
      S.rect(K.hip[0] + sw, K.hip[1] + 9, 3, 1, P.g1);
      // Wolkenstiefel vorn: weiß-gold, Spitze nach oben gerollt
      S.seg(lp(K.kF, K.fF, 0.45), K.fF, B.shinW + 2, B.shinW + 2, P.boot);
      const c = lp(K.kF, K.fF, 0.45);
      S.rect(c[0] - 2, c[1] - 1, B.shinW + 4, 2, P.g1);
      S.rect(K.fF[0] - 1, K.fF[1] - 1, B.shinW + 3, 2, P.g2);
      S.rect(K.fF[0] + B.shinW + 1, K.fF[1] - 3, 1, 2, P.g1);                                   // gerollte Spitze
      S.rect(K.fF[0], K.fF[1] - 4, 2, 1, P.cloud);                                              // Wolkenmuster
    },
    head(A) {
      if (P.head) return P.head(A, P);
      const { S, hx, hy, hw, T } = A;
      // Goldkrone mit Flammenkamm
      S.rect(hx - 3, hy - 5, hw + 2, 3, P.g2); S.rect(hx - 3, hy - 5, hw + 2, 1, P.g1);
      S.rect(hx - 3, hy - 3, hw + 2, 1, P.r1);
      S.rect(hx + hw - 3, hy - 6, 3, 3, P.g1); S.rect(hx + hw - 2, hy - 5, 1, 1, P.jade);        // Stirnjuwel
      S.rect(hx - 1, hy - 8, 1, 3, P.g1); S.rect(hx + 1, hy - 9, 1, 4, P.g1); S.rect(hx + 3, hy - 7, 1, 2, P.g2);   // Flammenkamm
      S.rect(hx - 2, hy - 7, 3, 2, P.r1); S.rect(hx - 1, hy - 8, 1, 1, P.r2);                      // roter Federbusch an der Wurzel
      // Ohrenschutz mit Quaste
      S.rect(hx - 5, hy - 3, 2, 5, P.g3); S.rect(hx - 5, hy - 3, 1, 5, P.g1);
      const q = Math.round(Math.sin(T * 0.15) * 1);
      S.rect(hx - 5 + q, hy + 2, 1, 3, P.r1); S.rect(hx - 6 + q, hy + 5, 2, 1, P.r2);
      if (P.reif) { S.rect(hx - 2, hy - 3, hw + 1, 1, P.reif); S.rect(hx + hw - 2, hy - 3, 1, 2, P.reif); }   // goldener Stirnreif
    },
    shoulder(A) {
      const { S, K, T, lp } = A;
      // Armschiene am vorderen Unterarm
      S.seg(lp(K.eF, K.hF, 0.15), lp(K.eF, K.hF, 0.8), 3, 3, P.g2);
      const bb = lp(K.eF, K.hF, 0.45); S.rect(bb[0] - 2, bb[1] - 1, 4, 1, P.g1);
      // Schulterstück: drei gewölbte Lamellen, oben ein Flammenkamm mit Juwel
      const s = K.sh;
      S.rect(s[0] - 2, s[1] - 5, 1, 2, P.g1); S.rect(s[0], s[1] - 6, 1, 3, P.g1); S.rect(s[0] + 2, s[1] - 5, 1, 2, P.g2);
      S.rect(s[0] - 3, s[1] - 3, 7, 3, P.g2); S.rect(s[0] - 3, s[1] - 3, 7, 1, P.g1); S.rect(s[0], s[1] - 2, 1, 1, P.r1);
      S.rect(s[0] - 4, s[1], 7, 2, P.g3); S.rect(s[0] - 4, s[1], 7, 1, P.g2);
      S.rect(s[0] - 4, s[1] + 2, 6, 2, P.g3); S.rect(s[0] - 4, s[1] + 2, 6, 1, P.g1);
      // rote Kordel mit Quaste
      const e = S.chain([s[0] + 4, s[1] + 2], Math.sin(T * 0.1) * 10 - 10, 6, 1, 1, P.r1, 0);
      S.rect(e[0] - 1, e[1], 2, 3, P.r1); S.rect(e[0] - 1, e[1], 2, 1, P.g1);
    },
    fx(A) {
      const { ctx, T, K, x, y, f, B } = A;
      const [cx, cy] = artPt(A, 0, -B.h * 0.55);
      if (P.aura) {
        softGlow(ctx, cx, cy, 30 + Math.sin(T * 0.1) * 3, P.aura, 0.16);
        for (let i = 0; i < 4; i++) {                                                // Goldflämmchen an den Füßen
          const ph = (T * 0.9 + i * 23) % 40, lx = (i - 1.5) * 5 + Math.sin(T * 0.1 + i) * 2;
          if (ph > 30) continue;
          artPx(A, lx, -2 - ph * 0.6, 1, 2, ph < 10 ? '#fff2c0' : ph < 20 ? P.g1 : P.g2);
        }
      } else softGlow(ctx, cx, cy, 22, '255,214,110', 0.06);
      // Glanz, der über die Rüstung wandert
      const g = T % 90;
      if (g < 10) { const q = K.add(K.hip, K.td, 2 + g * B.torso / 10); artPx(A, q[0] - 2 + (g % 3), q[1], 1, 1, '#ffffff'); }
      if (g >= 40 && g < 46) artPx(A, A.hx + 1, A.hy - 9 + (g - 40), 1, 1, '#ffffff');
    },
  };
}
const MK_GOLD = {
  g1: '#ffe27a', g2: '#e8a83a', g3: '#a8682a', g4: '#5a3414', r1: '#d02a2a', r2: '#7a1420', jade: '#3ad0a8',
  mirror: '#fff2c0', boot: '#f2ead8', cloud: '#e8a83a', feather: ['#4a2a14', '#d8b070', '#f6ecc8'], eye: ['#1a5a7a', '#7ae0d0'], fLen: 28,
};
HERO_ART.affenkoenig = monkeyArmor(MK_GOLD);
HERO_ART.grosserweiser = monkeyArmor(Object.assign({}, MK_GOLD, {
  g1: '#ffe9a0', g2: '#d8a040', g3: '#3a2a30', g4: '#1a1218', r1: '#c81e3a', r2: '#5a0a1a', jade: '#ff5a3a', mirror: '#ffd36b',
  boot: '#2a2228', cloud: '#ffd36b', feather: ['#3a1408', '#e8b048', '#ff7a3a'], eye: ['#7a1420', '#ffd36b'], fLen: 34,
  cape: true, aura: '255,200,90', reif: '#ffd36b',
}));

// Tigerfell: so trug ihn der Affe vom Blumenfruchtberg, bevor er König wurde
HERO_ART.tigerfell = {
  back(A) {
    const { S, K, o, T, f, dk, add } = A;
    artCurve(S, add(K.hip, K.td, 2), flowAngle(o, f, 20, 12) + 20, -5 + Math.sin(T * 0.13) * 3, 8, 2, 2, 1, dk('#c8202a'));   // Schärpenende
  },
  torso(A) {
    const { S, K, B, sk, add, lp } = A;
    const tp = d => add(K.hip, K.td, d);
    S.seg(tp(3), tp(B.torso - 2), 2, 3, mixHex(sk, 0.35));
    // Tigerfellschurz um die Hüfte, vorn bis über das Knie
    const t1 = lp(K.hip, K.kF, 0.9);
    S.rect(K.hip[0] - B.waist / 2 - 2, K.hip[1] - 2, B.waist + 4, 5, '#e0902a');
    S.seg(K.hip, t1, B.thighW + 3, B.thighW + 2, '#e0902a');
    for (const k of [0.2, 0.5, 0.8]) { const q = lp(K.hip, t1, k); S.rect(q[0] - 2, q[1], 3, 1, '#1a1420'); }
    for (const dx of [-3, 0, 2]) S.rect(K.hip[0] + dx, K.hip[1] - 1, 1, 3, '#1a1420');
    S.rect(t1[0] - 2, t1[1] + 1, 1, 2, '#e0902a'); S.rect(t1[0] + 1, t1[1] + 1, 1, 1, '#e0902a');   // ausgefranster Saum
    // rote Seidenschärpe
    const b = tp(2);
    S.rect(b[0] - B.waist / 2 - 1, b[1] - 1, B.waist + 2, 2, '#c8202a'); S.rect(b[0] + B.waist / 2 - 1, b[1] - 2, 2, 3, '#e8402a');
  },
  crown(A) {
    const { S, hx, hy, hw } = A;
    S.rect(hx - 3, hy - 3, hw + 1, 1, '#ffd36b'); S.rect(hx + hw - 3, hy - 4, 2, 2, '#ffe9a0');      // goldener Stirnreif
  },
};

// Ruyi Jingu Bang, erwacht: schwarzes Eisen, lange Goldkappen mit Ringen, glühende Inschrift
WEAPON_SHAPES.jingubang = (S, at, pt, P, c) => {
  S.seg(at(-14), at(23), 2, 2, c('#241a1a'));
  S.seg(at(-14), at(-9), 3, 3, c('#d8a040')); S.seg(at(17), at(23), 3, 3, c('#d8a040'));
  for (const k of [-13, -10, 18, 22]) S.seg(at(k), at(k + 0.4), 4, 4, c('#ffe9a0'));
  const on = (Date.now() / 140 | 0) % 6;
  for (let k = 0; k < 5; k++) S.seg(at(2 + k * 3), at(2.6 + k * 3), 1, 1, c(k === on ? '#fff2c0' : '#c8762a'));
};

// ============================================================
//  CUT-INS: kurze Bild-Einblendung, wenn ein Boss erscheint
//  oder in Rage gerät. Das Spiel steht still; Taste überspringt.
// ============================================================
const BOSS_KANJI = { nashorn: '犀', feuerfalke: '鳳', wolkenhirsch: '鹿', berggeist: '岳', baigujing: '骨', fengxi: '豬', gozan: '鬼', wukong: '猴', wukong2: '聖' };
const CutIn = {
  cur: null, seen: {},
  show(b, o = {}) {
    if (!b || typeof b.draw !== 'function') return;
    const key = (b.kind || '') + (o.rage ? ':r' : '');
    const first = !this.seen[key]; this.seen[key] = 1;
    const dur = o.rage ? 70 : first ? 150 : 90;
    this.cur = { b, t: 0, dur, rage: !!o.rage, title: o.title || b.title || '', sub: o.sub || b.sub || '',
      kanji: o.kanji || BOSS_KANJI[b.cutKind || b.kind] || '妖', col: o.col || (b.colors && b.colors[0]) || '#ffd36b' };
    G.msg = null; G.shake = Math.max(G.shake, 6);
  },
  // jeden Schritt: neue Bosse erkennen; true = das Spiel steht still
  block() {
    if (!this.cur && G.mode === 'play') for (const b of [Explore.boss, Story.boss]) {
      if (!b || b.dead || !b.active || !b.title || typeof b.draw !== 'function' || b.noCut) continue;
      if (!b._cut) { b._cut = true; b._cutPh = b.phase || 1; this.show(b); break; }
      if (b.phase && b.phase > b._cutPh && b.rage) { b._cutPh = b.phase; this.show(b, { rage: true, title: b.rage[0], sub: b.rage[1] }); break; }
    }
    const c = this.cur;
    if (!c) return false;
    c.t++;
    if (c.t > 24 && c.t < c.dur - 14 && (Input.take('light') || Input.take('jump') || Input.take('interact') || Input.take('heavy'))) c.t = c.dur - 14;
    if (c.t >= c.dur) { this.cur = null; Input.clear(); }
    return true;
  },
  draw(ctx) {
    const c = this.cur;
    if (!c) return;
    const t = c.t, D = c.dur, inK = Math.min(1, t / 14), outK = Math.min(1, (D - t) / 14), k = Math.min(inK, outK);
    const ease = 1 - Math.pow(1 - inK, 3), slide = (1 - ease) * 140 + (1 - outK) * -60;
    const top = x => 64 - x * 0.07, bot = x => (c.rage ? 132 : 158) - x * 0.07;
    ctx.save();
    ctx.fillStyle = `rgba(8,4,12,${0.6 * k})`; ctx.fillRect(0, 0, VW, VH);
    // Tuschestreifen mit ausgefransten Kanten
    ctx.globalAlpha = k;
    ctx.fillStyle = '#0c0810';
    for (let x = 0; x < VW; x += 2) {
      const j1 = ((x * 37) % 11) / 3 + Math.sin(x * 0.3) * 1.5, j2 = ((x * 53) % 13) / 3;
      ctx.fillRect(x, Math.round(top(x) - j1), 2, Math.round(bot(x) - top(x) + j1 + j2));
    }
    ctx.fillStyle = c.col;
    for (let x = 0; x < VW; x += 2) { ctx.fillRect(x, Math.round(top(x) - 4 - ((x * 17) % 5) / 2), 2, 1); ctx.fillRect(x, Math.round(bot(x) + 3 + ((x * 29) % 5) / 2), 2, 1); }
    // Speedlines
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    for (let i = 0; i < 14; i++) {
      const ly = 70 + ((i * 41) % 80), lx = VW - ((t * (6 + (i % 4) * 3) + i * 97) % (VW + 120));
      ctx.fillRect(Math.round(lx), Math.round(ly - lx * 0.07), 30 + (i % 3) * 18, 1);
    }
    // Clip auf den Streifen
    ctx.beginPath(); ctx.moveTo(0, top(0)); ctx.lineTo(VW, top(VW)); ctx.lineTo(VW, bot(VW)); ctx.lineTo(0, bot(0)); ctx.closePath(); ctx.clip();
    // großes Pinselzeichen hinter dem Boss
    ctx.font = 'bold 120px "KaiTi","STKaiti","Microsoft YaHei","Noto Serif CJK SC",serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = c.rage ? 'rgba(220,40,40,0.55)' : 'rgba(200,40,50,0.42)';
    ctx.fillText(c.kanji, 110 - slide * 0.3, 104);
    // der Boss selbst, groß
    const b = c.b, s = clamp(92 / Math.max(20, b.h || 40), 1.5, 2.5), keepF = b.facing, keepFl = b.flash;
    b.facing = 1; b.flash = 0;
    softGlow(ctx, 112 - slide, bot(112) - (b.h || 40) * s * 0.55, 60, '255,200,120', 0.18);
    ctx.translate(Math.round(112 - slide), Math.round(bot(112) + 6));
    ctx.scale(s, s);
    ctx.translate(-b.x, -b.y);
    try { if (b.drawBody) b.drawBody(ctx, b.x, null); else b.draw(ctx); } catch (e) { /* nur Zierde */ }
    b.facing = keepF; b.flash = keepFl;
    ctx.restore();
    // Schrift
    ctx.save(); ctx.globalAlpha = k;
    const tx = VW - 112 + slide * 0.6, words = c.title.split(/\s+/), lines = [];
    for (const w of words) { const l = lines[lines.length - 1]; if (l && (l + ' ' + w).length <= 12) lines[lines.length - 1] += ' ' + w; else lines.push(w); }
    const big = lines.every(l => l.length <= 13) ? 16 : 8, y0 = (c.rage ? 76 : 84) - lines.length * (big + 4) / 2;
    lines.forEach((l, i) => pixelText(ctx, l, tx, y0 + i * (big + 4) - 10, '#ffffff', 'center', big));
    if (c.sub) pixelText(ctx, c.sub, tx, y0 + lines.length * (big + 4) - 2, c.col, 'center');
    // rotes Siegel
    const sx = Math.round(tx + 70), sy = Math.round(y0 + lines.length * (big + 4) + 10);
    if (!c.rage && t > 20) {
      const pop = Math.max(1, 1.6 - (t - 20) * 0.08);
      ctx.translate(sx, sy); ctx.scale(pop, pop);
      ctx.fillStyle = '#b8202a'; ctx.fillRect(-9, -9, 18, 18); ctx.fillStyle = '#e8d8c0'; ctx.fillRect(-7, -7, 14, 1); ctx.fillRect(-7, 6, 14, 1);
      ctx.font = 'bold 12px "KaiTi","Microsoft YaHei",serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(c.kanji, 0, 0);
    }
    ctx.restore();
    if (t < 4) { ctx.fillStyle = `rgba(255,255,255,${0.7 - t * 0.17})`; ctx.fillRect(0, 0, VW, VH); }
  },
};
