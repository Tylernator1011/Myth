'use strict';
// ============================================================
//  Aufruhr im Himmel (Schritt C)
//   Nach dem Großen Weisen hört der Jadekaiser von einem neuen Affen in der alten Rüstung.
//   h1  Die vier Himmelskönige steigen auf den Blumenfruchtgipfel herab. Danach steht der Himmel offen.
//   h2  Am Südtor wartet Nezha, der Lotusprinz, auf seinen Feuerrädern.
//   h3  In Erlangs Wacht sieht dich das dritte Auge. Sein Hund Xiaotian kämpft mit.
//   h4  Zhong Kui, der Dämonenjäger, riecht die Geister in deinem Kürbis.
//   mo1/mo2  Chang'e im Mondpalast: der verlorene Stößel des Jadehasen und die Osmanthusblüten.
// ============================================================

const TAIBAI = 'Taibai Jinxing', NEZHA = 'Nezha', ERLANG = 'Erlang Shen', KUI = 'Zhong Kui', CHANGE = "Chang'e";
const TAIBAI_LOOK = { name: '', race: 'mensch', skin: '#f2d8c0', hair: '#f2f2f2', outfit: '#e8e0f0', accent: '#ffd36b', weapon: 'faust', armor: 'gewand' };
const NEZHA_LOOK = { name: '', race: 'mensch', skin: '#f6d2b0', hair: '#1a1420', outfit: '#d0202a', accent: '#ffd36b', weapon: 'feuerspeer', armor: 'gewand' };
const ERLANG_LOOK = { name: '', race: 'mensch', skin: '#f0d0b0', hair: '#14121c', outfit: '#3a4a6a', accent: '#e8eef4', weapon: 'dreispitz', armor: 'erlangruestung' };
const KUI_LOOK = { name: '', race: 'oniblut', skin: '#7a4a32', hair: '#0e0c12', outfit: '#a8202a', accent: '#1a1420', weapon: 'kuischwert', armor: 'gewand' };
const CHANGE_LOOK = { name: '', race: 'mensch', skin: '#f6e2d4', hair: '#1a1424', outfit: '#e8eefc', accent: '#c8a8ff', weapon: 'faust', armor: 'gewand' };
QUEST_LINES.himmel = { name: 'Aufruhr im Himmel', col: '#f2d27a' };
QUEST_LINES.mond = { name: "Licht des Mondes", col: '#c8d8ff' };
const HM = () => { const S = Save.data; if (!S) return {}; if (!S.hm) S.hm = {}; return S.hm; };

// ---------- Rüstungsgrafik: Himmelskönige (eine Rüstung, vier Farben) und Erlang ----------
const KPAL = {};
const KPAL_BASE = { g1: '#fff0b0', g2: '#e0b040', g3: '#3a6a5a', g4: '#1a2a24', r1: '#c8302a', r2: '#6a1418', jade: '#3ad0a8',
  mirror: '#fff6d0', boot: '#2a3a34', cloud: '#e0b040', feather: ['#000', '#000', '#000'], eye: ['#000', '#000'], fLen: 0, noFeather: true, cape: true,
  head(A, P) {                                                        // Himmelskrone: breiter Goldreif mit hohen Flügeln
    const { S, hx, hy, hw } = A;
    S.rect(hx - 4, hy - 4, hw + 4, 3, P.g2); S.rect(hx - 4, hy - 4, hw + 4, 1, P.g1);
    S.rect(hx - 1, hy - 8, 3, 4, P.g2); S.rect(hx, hy - 9, 1, 1, P.g1); S.rect(hx, hy - 7, 1, 1, P.jade);
    S.rect(hx - 6, hy - 7, 2, 4, P.g2); S.rect(hx - 7, hy - 9, 2, 3, P.g1); S.rect(hx + hw, hy - 7, 2, 4, P.g2); S.rect(hx + hw + 1, hy - 9, 2, 3, P.g1);
    S.rect(hx - 4, hy - 2, 1, 4, P.r1);
  },
};
Object.assign(KPAL, KPAL_BASE);
HERO_ART.koenigsruestung = monkeyArmor(KPAL);
HERO_ART.erlangruestung = monkeyArmor({ g1: '#e8eef6', g2: '#b4c0d0', g3: '#7a88a0', g4: '#3a4660', r1: '#3a6ad0', r2: '#1a2a6a', jade: '#ffd36b',
  mirror: '#f4f8ff', boot: '#22283a', cloud: '#c8d0dc', feather: ['#000', '#000', '#000'], eye: ['#000', '#000'], fLen: 0, noFeather: true, cape: true,
  head(A, P) {                                                        // Silberhelm mit Flügeln und dem dritten Auge
    const { S, hx, hy, hw, T } = A;
    S.rect(hx - 3, hy - 5, hw + 2, 3, P.g2); S.rect(hx - 3, hy - 5, hw + 2, 1, P.g1);
    S.rect(hx - 5, hy - 8, 2, 4, P.g2); S.rect(hx - 6, hy - 10, 2, 3, P.g1);
    S.rect(hx + 1, hy - 8, 1, 3, P.r1); S.rect(hx, hy - 10, 3, 2, P.r1);
    const open = (T >> 6) % 5 !== 0;
    S.rect(hx + hw - 2, hy - 2, 1, 3, '#f4f8ff'); if (open) S.rect(hx + hw - 2, hy - 1, 1, 1, '#ffd36b');
  } });

// ---------- Ausrüstung ----------
const HM_SRC = q => ({ src: 'quest', quest: q, text: 'Questline: Aufruhr im Himmel' });
WEAPON_SHAPES.feuerspeer = (S, at, pt, P, c) => {                  // Feuerspitzenspeer mit roter Quaste
  S.seg(at(-14), at(24), 2, 2, c('#7a1a1a')); S.seg(at(22), at(24), 3, 3, c('#ffd36b'));
  S.seg(at(24), at(31), 3, 1, c('#fff2d0')); S.seg(pt(24, 1.5), pt(28, 0), 2, 1, c('#ffb347'));
  const w = (Date.now() / 90 | 0) % 2;
  S.seg(pt(22, -2), pt(19, -4 - w), 2, 2, c('#d0202a')); S.seg(pt(21, 2), pt(18, 4 + w), 2, 2, c('#d0202a'));
  S.seg(at(29), at(31 + w), 1, 1, c('#ff7a2a'));
};
WEAPON_SHAPES.dreispitz = (S, at, pt, P, c) => {                   // dreispitzige, zweischneidige Klinge
  S.seg(at(-14), at(21), 2, 2, c('#2a2a3a')); S.seg(at(19), at(21), 4, 4, c('#c8d0dc'));
  S.seg(at(21), at(32), 3, 1, c('#f4f8ff')); S.seg(pt(21, 2.5), pt(28, 3), 2, 1, c('#c8d0dc')); S.seg(pt(21, -2.5), pt(28, -3), 2, 1, c('#c8d0dc'));
  S.seg(at(-14), at(-12), 3, 3, c('#3a6ad0'));
};
WEAPON_SHAPES.kuischwert = (S, at, pt, P, c) => {                  // breites Dämonenschwert mit Siegeln
  S.seg(at(-4), at(1), 2, 2, c('#2a1a14')); S.seg(at(1), at(2), 5, 5, c('#c8a040'));
  S.seg(at(2), at(22), 4, 1, c('#d8dce4')); S.seg(at(3), at(20), 1, 1, c('#8a2a2a'));
  for (const k of [6, 11, 16]) S.seg(at(k), at(k + 1), 2, 2, c('#ffd36b'));
};
WEAPONS.push(
  { id: 'feuerspeer', name: 'Feuerspitzenspeer', base: 'guandao', w: 2, dmg: 1.36, speed: 1, reach: 20, tempo: 'langsam', pal: { s: 'feuerspeer', len: 1.1 },
    src: HM_SRC('h2'), m: { crit: 6, dmg: 6 }, desc: 'Nezhas Speer. Die Spitze brennt, die rote Quaste flattert auch ohne Wind.' },
  { id: 'dreispitz', name: 'Dreispitzklinge', base: 'guandao', w: 2, dmg: 1.42, speed: 1, reach: 22, tempo: 'langsam', pal: { s: 'dreispitz', len: 1.15 },
    src: HM_SRC('h3'), m: { boss: 12 }, desc: 'Erlang Shens zweischneidige Klinge mit drei Spitzen. Schneidet in beide Richtungen.' },
  { id: 'kuischwert', name: 'Schwert des Dämonenjägers', base: 'jian', w: 1, dmg: 1.36, speed: 1, reach: 14, tempo: 'schnell', pal: { s: 'kuischwert' },
    src: HM_SRC('h4'), m: { leech: 8, 'vs.gaki': 25 }, desc: 'Zhong Kuis breites Schwert mit drei Goldsiegeln. Geister fürchten es.' });
ARMORS.push(
  { id: 'erlangruestung', name: 'Silberrüstung des Erlang', base: 'panzer', w: 1, def: 0.46, pal: { s: 'erlangruestung', iron: '#8a92a0', gold: '#e8eef4' },
    src: HM_SRC('h3'), m: { hp: 24, crit: 6 }, desc: 'Silber und Blau, Flügelhelm, und auf der Stirn ein drittes Auge, das manchmal blinzelt.' },
  { id: 'koenigsruestung', name: 'Rüstung der Himmelskönige', base: 'panzer', w: 2, def: 0.52, pal: { s: 'koenigsruestung', iron: '#3a6a5a', gold: '#e0b040' },
    src: { src: 'craft', mats: { himmelsjade: 10, seide: 6 }, mon: 1500 }, m: { hp: 40, kbIn: 30 },
    desc: 'Schwerer Goldpanzer mit Jade und Flügelkrone, wie ihn die vier Wächter des Himmels tragen.' });
TALISMANS.push(
  { id: 'feuerraeder', name: 'Wind-Feuer-Räder', col: '#ff7a2a', k: '輪', m: { run: 10, dodge: 4 }, desc: 'Nezhas Räder als Fußkettchen: schneller laufen, öfter ausweichen.', src: HM_SRC('h2') },
  { id: 'jadehase', name: 'Jadehase', col: '#c8d8ff', k: '兔', m: { jump: 12, xp: 6 }, desc: 'Ein kleiner Hase aus Mondjade. Höher springen, mehr Erfahrung.', src: { src: 'quest', quest: 'mo1', text: "Chang'e im Mondpalast" } },
  { id: 'kuisiegel', name: 'Siegel des Dämonenjägers', col: '#c8202a', k: '斬', m: { boss: 8, dmg: 4 }, desc: 'Zhong Kuis rotes Siegel. Mehr Schaden, besonders gegen Bosse.', src: HM_SRC('h4') });
Object.assign(MATERIALS, {
  himmelsjade: { name: 'Himmelsjade', col: '#7fd6c8', k: '玉', from: 'Himmelsgeneräle und Wolkenschützen' },
});
Object.assign(MAT_DROPS, { himmelsgeneral: ['himmelsjade', 0.6], wolkenschuetze: ['himmelsjade', 0.5] });
Object.assign(ENEMY_XP, { himmelsgeneral: 90, wolkenschuetze: 70, xiaotian: 0, koenige: 3200, nezha: 2600, erlang: 3400, zhongkui: 3000 });
Object.assign(BOSS_KANJI, { koenige: '天', nezha: '哪', erlang: '楊', zhongkui: '馗' });
if (typeof BREWS !== 'undefined') BREWS.mondwein = { name: 'Mondwein', col: '#c8d8ff', k: '月', fx: p => { const D = Kuerbis.data(); if (D.spirit) D.sg = Math.min(100, D.sg + 50); },
  desc: "Chang'es Osmanthuswein. Heilt und füllt die Geistleiste zur Hälfte.", gift: true };

// ---------- Gebiete ----------
Object.assign(ROOMS, {
  suedtor: { name: 'Südtor des Himmels', realm: 'himmel', theme: 'palace', cols: 96, rows: 14, map: [26, -10, 4, 1],
    solid: [[0, 12, 4, 2], [8, 12, 88, 2]], plat: [[3, 8, 6], [20, 8, 6], [44, 7, 8], [46, 3, 4], [72, 8, 6]],
    ene: [['tianbing', 30, 12], ['wolkenschuetze', 58, 7], ['himmelsgeneral', 84, 12]],
    shrine: [14, 12],
    exits: [{ s: 'D', a: 4, b: 7, to: 'blumengipfel', bossLock: true }, { s: 'R', a: 9, b: 11, to: 'erlangwacht', need: 'erlangpfad', bossLock: true },
      { s: 'U', a: 46, b: 49, to: 'guanghan', bossLock: true }],
    deco: [['torii', 54, 12, 60, '#e8b43a'], ['lamp', 34, 12], ['lamp', 76, 12]] },
  erlangwacht: { name: 'Erlangs Wacht', realm: 'himmel', theme: 'storm', cols: 80, rows: 14, map: [30, -10, 3, 1],
    solid: [[0, 12, 80, 2]], plat: [[14, 8, 6], [34, 6, 8], [60, 8, 6]],
    ene: [['himmelsgeneral', 20, 12], ['wolkenschuetze', 36, 5], ['tianbing', 66, 12]],
    exits: [{ s: 'L', a: 9, b: 11, to: 'suedtor', bossLock: true }, { s: 'R', a: 9, b: 11, to: 'kuihalle', need: 'kuipfad', bossLock: true }],
    deco: [['drum', 6, 12], ['drum', 74, 12], ['lamp', 44, 12]] },
  kuihalle: { name: 'Halle des Dämonenjägers', realm: 'himmel', theme: 'palace', cols: 64, rows: 14, map: [33, -10, 2, 1],
    solid: [[0, 12, 64, 2]], plat: [[18, 8, 6], [40, 8, 6]],
    shrine: [6, 12],
    exits: [{ s: 'L', a: 9, b: 11, to: 'erlangwacht', bossLock: true }],
    deco: [['lamp', 12, 12], ['lamp', 56, 12], ['throne', 58, 12]] },
  guanghan: { name: 'Mondpalast Guanghan', realm: 'himmel', theme: 'stars', cols: 72, rows: 14, map: [27, -11, 3, 1],
    solid: [[0, 12, 44, 2], [48, 12, 24, 2]], plat: [[44, 9, 4], [10, 8, 6], [56, 8, 6], [30, 6, 6]],
    shrine: [36, 12],
    exits: [{ s: 'D', a: 44, b: 47, to: 'suedtor' }],
    deco: [['lamp', 22, 12], ['lamp', 64, 12]] },
});
ROOMS.blumengipfel.plat.push([59, 4, 6]);
ROOMS.blumengipfel.exits.push({ s: 'U', a: 60, b: 63, to: 'suedtor', need: 'suedtor', bossLock: true });
Object.assign(KEYS, {
  suedtor: { name: 'Wolkenpfad zum Südtor', sub: 'ÜBER DEM BLUMENFRUCHTGIPFEL ÖFFNET SICH DER HIMMEL', col: '#f2d27a' },
  erlangpfad: { name: 'Weg zu Erlangs Wacht', sub: 'DAS SÜDTOR LÄSST DICH WEITER', col: '#c8d0dc' },
  kuipfad: { name: 'Weg zur Halle des Dämonenjägers', sub: 'HINTER ERLANGS WACHT BRENNT EIN ROTES LICHT', col: '#c8202a' },
});

// ---------- Gegner ----------
class Himmelsgeneral extends Tianbing {
  constructor(x, y) {
    super(x, y);
    Object.assign(this, { kind: 'himmelsgeneral', hp: 120, maxHp: 120, h: 42, kbMul: 0.7, combo: 0,
      look: { name: '', race: 'mensch', skin: '#e8c8a8', hair: '#1d1a2b', outfit: '#2a4a8a', accent: '#ffd36b', weapon: 'mondsichel', armor: 'panzer' },
      colors: ['#ffd36b', '#2a4a8a', '#dfe6ee'] });
  }
  ai() {
    const P = this.player;
    if (this.mode === 'thrust' && this.mt === 1 && this.combo < 2) { this.combo++; this.mode = 'wind'; this.mt = 10; this.hitDone = false; this.facePlayer(); return; }
    if (this.mode === 'rec' && this.mt === 26) this.combo = 0;
    if (this.mode === 'walk' && this.cd <= 0 && Math.abs(P.x - this.x) > 90 && Math.abs(P.x - this.x) < 180 && this.onGround && Math.random() < 0.02) {
      this.facePlayer(); this.vy = -5.6; this.vx = this.facing * 3.2; this.onGround = false; this.mode = 'leap'; this.hitDone = false; return;
    }
    if (this.mode === 'leap') {
      if (this.vy > 0) this.attackBox(-8, -40, 34, 40, 14, 3, -3);
      if (this.onGround) { G.shake = Math.max(G.shake, 3); FX.dust(this.x, this.y, 6); this.mode = 'rec'; this.mt = 30; }
      return;
    }
    super.ai();
  }
  targetPose() { return this.mode === 'leap' ? heroPose(this.vy < 0 ? 'wpAirUp' : 'wpAirDown', this.t) : super.targetPose(); }
}
class Wolkenschuetze extends Enemy {
  constructor(x, y) {
    super(x, y);
    Object.assign(this, { kind: 'wolkenschuetze', w: 12, h: 38, hp: 50, maxHp: 50, cd: 60 + Math.random() * 60, rig: clonePose(HERO_POSES.idle),
      look: { name: '', race: 'mensch', skin: '#f2d8c0', hair: '#2a1a14', outfit: '#e8eef4', accent: '#3a8ad0', weapon: 'faust', armor: 'lamellen' },
      colors: ['#3a8ad0', '#e8eef4', '#ffffff'] });
  }
  ai() {
    const P = this.player, d = this.facePlayer();
    if (this.cd > 0) this.cd--;
    if (P.state === 'dead') { this.vx *= 0.8; return; }
    if (this.mode === 'aim') {
      this.vx *= 0.7;
      if (--this.mt <= 0) {
        const dx = P.x - this.x, dy = (P.y - 20) - (this.y - 26), l = Math.hypot(dx, dy) || 1;
        G.effects.push(new EnemyShot(this.x + this.facing * 8, this.y - 26, dx / l * 4.2, dy / l * 4.2, 9, '#9fd8ff'));
        this.mode = 'walk'; this.cd = 90 + Math.random() * 50;
      }
      return;
    }
    const want = d < 70 ? -1 : d > 160 ? 1 : 0;              // hält Abstand
    this.vx += (this.facing * want * 1.3 - this.vx) * 0.12;
    if (d < 70 && this.onGround && Math.random() < 0.015) { this.vy = -4.8; this.vx = -this.facing * 2.6; this.onGround = false; }
    if (this.cd <= 0 && d < 240 && Math.abs(P.y - this.y) < 120) { this.mode = 'aim'; this.mt = 30; }
  }
  targetPose() { return heroPose(this.hitstun > 0 ? 'hurt' : this.mode === 'aim' ? 'palm' : !this.onGround ? 'jump' : Math.abs(this.vx) > 0.3 ? 'run' : 'idle', this.t); }
  drawBody(ctx, x, white) {
    drawHero(ctx, x, this.y, this.facing, this.rig, this.look, { tint: white, grounded: this.onGround, vx: this.vx, vy: this.vy, t: this.t });
    if (white) return;
    const bx = Math.round(x + this.facing * 9), by = Math.round(this.y - 26), f = this.facing;   // Bogen
    ctx.fillStyle = '#8a5a2a';
    for (let i = -8; i <= 8; i++) ctx.fillRect(bx + f * Math.round(3 - (i * i) / 22), by + i, 1, 1);
    ctx.fillStyle = '#e8eef4'; ctx.fillRect(bx - f * 1, by - 8, 1, 17);
    if (this.mode === 'aim') { ctx.fillStyle = '#9fd8ff'; ctx.fillRect(bx - (f > 0 ? 8 : -1), by, 9, 1); if ((this.t >> 2) % 2) pixelText(ctx, '!', x, this.y - this.h - 16, '#ff5a5a', 'center'); }
  }
}
// Xiaotian, Erlangs Himmelshund: schwarz, schnell, beißt und springt
class Xiaotian extends Enemy {
  constructor(x, y) {
    super(x, y);
    Object.assign(this, { kind: 'xiaotian', w: 22, h: 16, hp: 70, maxHp: 70, kbMul: 0.8, cd: 40, gait: 0, colors: ['#2a2a34', '#ffd36b', '#ffffff'] });
  }
  ai() {
    const P = this.player, d = this.facePlayer();
    if (this.cd > 0) this.cd--;
    if (this.mode === 'pounce') {
      this.attackBox(-6, -16, 26, 16, 9, 2.6, -2.4);
      if (this.onGround) { this.mode = 'walk'; this.cd = 50; this.vx *= 0.3; }
      return;
    }
    this.vx += (this.facing * (d > 30 ? 3 : 0.5) - this.vx) * 0.15;
    if (this.cd <= 0 && d < 90 && this.onGround) { this.mode = 'pounce'; this.vy = -4.6; this.vx = this.facing * 4.4; this.onGround = false; this.hitDone = false; }
  }
  die() { this.dead = true; FX.burst(this.x, this.y - 8, ['#2a2a34', '#ffd36b', '#ffffff'], 18, 2, 2, 24, -0.02); FX.num(this.x, this.y - 24, 'WINSEL', '#c8d0dc'); }
  draw(ctx) {
    const white = this.flash > 0 ? '#ffffff' : null, c = col => white || col, x = Math.round(this.x), y = Math.round(this.y), f = this.facing;
    this.gait += Math.abs(this.vx) * 0.25;
    const leg = i => Math.round(Math.sin(this.gait + i * Math.PI) * 2);
    const bx = (dx, dy, w, h, col) => vbox(ctx, f > 0 ? x + dx : x - dx - w, y + dy, w, h, c(col), 1);
    softGlow(ctx, x, y - 8, 14, '255,210,100', white ? 0 : 0.1);
    bx(-10 + leg(0), -5, 3, 5, '#1a1a22'); bx(6 + leg(1), -5, 3, 5, '#1a1a22');
    bx(-12, -14, 20, 9, '#2a2a34'); bx(-14, -16, 4, 3, '#2a2a34');                         // Rumpf, Schwanz
    bx(6, -19, 9, 8, '#2a2a34'); bx(13, -16, 5, 4, '#2a2a34'); bx(7, -22, 3, 4, '#2a2a34');  // Kopf, Schnauze, Ohr
    bx(11, -18, 2, 1, '#ffd36b'); bx(-6, -15, 10, 1, '#ffd36b');                            // Auge, Goldhalsband
    if (this.mode === 'pounce') bx(15, -13, 3, 2, '#ffffff');
  }
}
ENEMY_MAKERS.himmelsgeneral = (x, y) => new Himmelsgeneral(x, y);
ENEMY_MAKERS.wolkenschuetze = (x, y) => new Wolkenschuetze(x, y);

// ---------- Boss-Effekte ----------
function hurtPlayerBox(src, x, y, w, h, dmg, kx, ky) {
  const P = G.player;
  return overlap(x, y, w, h, P.x - P.w / 2, P.y - P.h, P.w, P.h) && P.hurt(dmg, kx, ky, src);
}
// Klangwelle der Pipa: tief (drüberspringen) oder hoch (drunter bleiben)
class SoundWave {
  constructor(x, y, dir, high) { Object.assign(this, { x, y, dir, high, t: 0, done: false, hit: false }); }
  onParry() { this.hit = true; this.done = true; }
  update() {
    this.t++; this.x += this.dir * 3.2;
    const top = this.high ? this.y - 54 : this.y - 16;
    if (!this.hit && hurtPlayerBox(this, this.x - 4, top, 8, 16, 11, this.dir * 3, -2)) this.hit = true;
    if (this.t > 150 || this.x < -20 || this.x > LEVEL.w + 20) this.done = true;
  }
  draw(ctx) {
    const top = this.high ? this.y - 54 : this.y - 16, x = Math.round(this.x);
    softGlow(ctx, x, top + 8, 14, '242,234,216', 0.25);
    for (let i = 0; i < 3; i++) { ctx.fillStyle = i ? 'rgba(242,234,216,0.5)' : '#ffffff'; ctx.fillRect(x - this.dir * i * 4, top + i, 2, 16 - i * 2); }
    if ((this.t >> 3) % 2) pixelText(ctx, '♪', x, top - 8, '#f2ead8', 'center');
  }
}
// Perle des Westkönigs: kreist kurz, sucht dich, platzt
class PearlShot {
  constructor(x, y) { Object.assign(this, { x, y, vx: 0, vy: -1.5, t: 0, done: false, hit: false }); }
  onParry() { this.burst(); }
  burst() { this.done = true; G.shake = Math.max(G.shake, 4); FX.burst(this.x, this.y, ['#ff5a3a', '#ffd36b', '#ffffff'], 18, 2.6, 2, 20, 0); }
  update() {
    this.t++;
    const P = G.player, dx = P.x - this.x, dy = P.y - 20 - this.y, d = Math.hypot(dx, dy) || 1, sp = this.t < 40 ? 0.6 : 2.6;
    this.vx += (dx / d * sp - this.vx) * 0.05; this.vy += (dy / d * sp - this.vy) * 0.05;
    this.x += this.vx; this.y += this.vy;
    if (!this.hit && d < 10 && P.hurt(13, Math.sign(dx) * 3, -3, this)) { this.hit = true; this.burst(); }
    if (this.t > 240) this.burst();
  }
  draw(ctx) {
    const x = Math.round(this.x), y = Math.round(this.y);
    softGlow(ctx, x, y, 14, '255,90,58', 0.35);
    vbox(ctx, x - 4, y - 4, 8, 8, '#ff5a3a', 3); ctx.fillStyle = '#ffd36b'; ctx.fillRect(x - 2, y - 2, 2, 2);
  }
}
// Schlange des Westkönigs: Linie am Boden, dann schießt sie heraus
class SerpentStrike {
  constructor(x, y, dir, len) { Object.assign(this, { x, y, dir, len, t: 0, done: false, hit: false }); }
  onParry() { this.hit = true; }
  update() {
    this.t++;
    const a = this.t - 30;
    if (a >= 0 && a < 16 && !this.hit) {
      const cur = this.len * Math.min(1, a / 8), x0 = this.dir > 0 ? this.x : this.x - cur;
      if (hurtPlayerBox(this, x0, this.y - 12, cur, 12, 12, this.dir * 3, -3.5)) this.hit = true;
    }
    if (a > 30) this.done = true;
  }
  draw(ctx) {
    const a = this.t - 30;
    if (a < 0) { if ((this.t >> 2) % 2) { ctx.fillStyle = 'rgba(255,90,58,0.5)'; ctx.fillRect(Math.round(this.dir > 0 ? this.x : this.x - this.len), this.y - 1, this.len, 1); } return; }
    const cur = this.len * Math.min(1, a / 8) * (a > 22 ? (30 - a) / 8 : 1);
    for (let i = 0; i < cur; i += 3) {
      const x = this.x + this.dir * i, y = this.y - 6 + Math.sin(i * 0.25 - a * 0.6) * 3;
      vbox(ctx, x - 2, y - 2, 4, 4, i % 9 < 3 ? '#a8302a' : '#5a7a3a', 1);
    }
    const hx = this.x + this.dir * cur, hy = this.y - 6 + Math.sin(cur * 0.25 - a * 0.6) * 3;
    vbox(ctx, hx - 4, hy - 4, 8, 6, '#5a7a3a', 2); ctx.fillStyle = '#ffd36b'; ctx.fillRect(Math.round(hx + this.dir * 1), Math.round(hy - 2), 1, 1);
  }
}
// Schirm des Nordkönigs: Finsternis, nur um dich herum bleibt es hell
class Darkness {
  constructor(dur) { Object.assign(this, { t: 0, dur, done: false }); }
  update() { if (++this.t >= this.dur) this.done = true; }
  draw(ctx) {
    const P = G.player, a = Math.min(1, this.t / 20, (this.dur - this.t) / 20) * 0.88;
    const cx = P.x, cy = P.y - 20, r = 46;
    const g = ctx.createRadialGradient(cx, cy, r * 0.5, cx, cy, r * 1.6);
    g.addColorStop(0, 'rgba(6,10,14,0)'); g.addColorStop(1, `rgba(6,10,14,${a})`);
    ctx.fillStyle = g; ctx.fillRect(G.cam.x - 20, G.cam.y - 20, VW + 40, VH + 40);
  }
}
// Spur aus Feuer hinter Nezhas Rädern
class FireTrail {
  constructor(x, y) { Object.assign(this, { x, y, t: 0, done: false, hit: false }); }
  onParry() { this.done = true; }
  update() {
    this.t++;
    if (this.t > 12 && !this.hit && hurtPlayerBox(this, this.x - 5, this.y - 8, 10, 8, 6, 0, -3)) this.hit = true;
    if (this.t > 100) this.done = true;
  }
  draw(ctx) {
    const h = 4 + ((this.t >> 2) + this.x) % 4, a = this.t > 80 ? (100 - this.t) / 20 : 1;
    ctx.globalAlpha = a; ctx.fillStyle = '#d0202a'; ctx.fillRect(Math.round(this.x - 2), this.y - h, 4, h);
    ctx.fillStyle = '#ffb347'; ctx.fillRect(Math.round(this.x - 1), this.y - h + 1, 2, h - 2); ctx.globalAlpha = 1;
  }
}
// Qiankun-Ring: fliegt hinaus und kommt zurück
class RingShot {
  constructor(b, dir) { Object.assign(this, { b, x: b.x + dir * 10, y: b.y - 26, dir, t: 0, done: false, hit: false, back: false }); }
  onParry() { this.back = true; this.hit = true; }
  update() {
    this.t++;
    const sp = 5 - this.t * 0.09;
    if (sp > 0 && !this.back) this.x += this.dir * sp; else { this.back = true; const dx = this.b.x - this.x, dy = this.b.y - 26 - this.y, d = Math.hypot(dx, dy) || 1; this.x += dx / d * 5; this.y += dy / d * 5; if (d < 8 || this.b.dead) this.done = true; }
    if (!this.hit && hurtPlayerBox(this, this.x - 7, this.y - 7, 14, 14, 12, this.dir * 3, -2)) this.hit = true;
    if (this.back && this.t % 10 === 0) this.hit = false;
    if (this.t > 200) this.done = true;
  }
  draw(ctx) {
    const x = Math.round(this.x), y = Math.round(this.y), a = this.t * 0.5;
    softGlow(ctx, x, y, 12, '255,210,100', 0.3);
    ctx.fillStyle = '#ffd36b';
    for (let i = 0; i < 12; i++) { const an = a + i / 12 * Math.PI * 2; ctx.fillRect(Math.round(x + Math.cos(an) * 6), Math.round(y + Math.sin(an) * 6), 2, 2); }
  }
}
// Strahl aus dem dritten Auge: dünne Linie zielt, dann brennt der Strahl
class EyeBeam {
  constructor(b, tx, ty, delay, sweep) {
    const ox = b.x + b.facing * 4, oy = b.y - b.h + 6;
    Object.assign(this, { b, ox, oy, a: Math.atan2(ty - oy, tx - ox), delay, sweep: sweep || 0, t: 0, done: false, hit: false });
  }
  onParry() { this.hit = true; }
  update() {
    this.t++;
    if (this.b.dead) { this.done = true; return; }
    this.ox = this.b.x + this.b.facing * 4; this.oy = this.b.y - this.b.h + 6;
    const fire = this.t - this.delay;
    if (fire >= 0 && this.sweep) this.a += this.sweep;
    if (fire >= 0 && fire < 30 && !this.hit) {
      const P = G.player, px = P.x, py = P.y - P.h / 2, dx = Math.cos(this.a), dy = Math.sin(this.a);
      const along = (px - this.ox) * dx + (py - this.oy) * dy, perp = Math.abs((px - this.ox) * dy - (py - this.oy) * dx);
      if (along > 0 && perp < 9 && P.hurt(15, Math.sign(dx) * 3, -2.5, this)) this.hit = true;
    }
    if (fire === 0) G.shake = Math.max(G.shake, 5);
    if (fire > 32) this.done = true;
  }
  draw(ctx) {
    const fire = this.t - this.delay, L = 420, dx = Math.cos(this.a), dy = Math.sin(this.a);
    ctx.save(); ctx.translate(this.ox, this.oy); ctx.rotate(this.a);
    if (fire < 0) { if ((this.t >> 2) % 2) { ctx.fillStyle = 'rgba(255,211,107,0.6)'; ctx.fillRect(0, 0, L, 1); } }
    else {
      const w = fire < 4 ? fire * 2 : fire > 26 ? (32 - fire) * 2 : 8;
      ctx.fillStyle = 'rgba(255,211,107,0.45)'; ctx.fillRect(0, -w, L, w * 2);
      ctx.fillStyle = '#fff6d0'; ctx.fillRect(0, -w / 3, L, Math.max(1, w * 2 / 3));
    }
    ctx.restore();
    if (fire >= 0) softGlow(ctx, this.ox + dx * 8, this.oy + dy * 8, 18, '255,211,107', 0.4);
  }
}
// Fledermäuse des Dämonenjägers: flattern auf dich zu
class BatShot {
  constructor(x, y, i) { Object.assign(this, { x, y, vx: (i % 2 ? 1 : -1) * 1.5, vy: -2, t: -i * 6, done: false, hit: false }); }
  onParry() { this.done = true; FX.burst(this.x, this.y, ['#2a1a2a', '#c8202a'], 6, 1.4, 1, 12, 0); }
  update() {
    this.t++; if (this.t < 0) return;
    const P = G.player, dx = P.x - this.x, dy = P.y - 22 - this.y, d = Math.hypot(dx, dy) || 1;
    this.vx += (dx / d * 2.4 - this.vx) * 0.04; this.vy += (dy / d * 2.4 - this.vy) * 0.04 + Math.sin(this.t * 0.4) * 0.15;
    this.x += this.vx; this.y += this.vy;
    if (!this.hit && d < 8 && P.hurt(7, Math.sign(dx) * 2, -2, this)) { this.hit = true; this.done = true; }
    if (this.t > 220) this.done = true;
  }
  draw(ctx) {
    if (this.t < 0) return;
    const x = Math.round(this.x), y = Math.round(this.y), w = (this.t >> 2) % 2 ? -2 : 1;
    ctx.fillStyle = '#2a1a2a'; ctx.fillRect(x - 2, y - 1, 4, 3); ctx.fillRect(x - 6, y + w, 4, 2); ctx.fillRect(x + 2, y + w, 4, 2);
    ctx.fillStyle = '#ff3b3b'; ctx.fillRect(x - 1, y, 1, 1); ctx.fillRect(x + 1, y, 1, 1);
  }
}
// Siegel "斬" am Boden: erst ein Kreis, dann ein roter Schlag, saugt Geistkraft
class KuiSeal {
  constructor(x, gy) { Object.assign(this, { x, gy, t: 0, done: false, hit: false }); }
  onParry() { this.hit = true; }
  update() {
    this.t++;
    if (this.t === 46) {
      G.shake = Math.max(G.shake, 7); FX.burst(this.x, this.gy - 10, ['#c8202a', '#ffd36b', '#ffffff'], 24, 3, 2, 24, -0.02);
      if (!this.hit && hurtPlayerBox(this, this.x - 22, this.gy - 50, 44, 50, 14, 0, -4.4)) {
        this.hit = true;
        const D = Save.data && Save.data.kb;
        if (D && D.sg > 0) { D.sg = Math.max(0, D.sg - 35); FX.num(G.player.x, G.player.y - 64, 'GEIST GEBANNT', '#c8202a'); }
      }
    }
    if (this.t > 70) this.done = true;
  }
  draw(ctx) {
    const k = Math.min(1, this.t / 46), x = Math.round(this.x);
    if (this.t < 46) {
      ctx.strokeStyle = `rgba(200,32,42,${0.3 + k * 0.6})`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(x, this.gy - 2, 24, 5, 0, 0, Math.PI * 2 * k); ctx.stroke();
      if ((this.t >> 3) % 2) pixelText(ctx, '斬', x, this.gy - 26, '#c8202a', 'center', 16);
    } else {
      const a = 1 - (this.t - 46) / 24;
      ctx.globalAlpha = a; ctx.fillStyle = '#c8202a'; ctx.fillRect(x - 3, this.gy - 60, 6, 60);
      ctx.fillStyle = '#ffd36b'; ctx.fillRect(x - 1, this.gy - 60, 2, 60); ctx.globalAlpha = 1;
    }
  }
}

// ============================================================
//  Bosse
// ============================================================
// Figur größer zeichnen (Könige, Zhong Kui)
function drawBig(ctx, x, y, f, rig, look, o, s) {
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(s, s);
  drawHero(ctx, 0, 0, f, rig, look, o);
  ctx.restore();
}
const KINGS = [
  { name: 'ZENGZHANG', title: 'KÖNIG DES SÜDENS', sub: 'DAS SCHWERT, DAS ALLES WACHSEN LÄSST', kanji: '南', col: '#6a9aff',
    look: { skin: '#5a7ac8', outfit: '#2a4a8a', accent: '#ffd36b', weapon: 'jian' }, pal: { g3: '#2a4a8a', g4: '#121a3a', jade: '#9fd8ff', boot: '#1a2a4a' } },
  { name: 'CHIGUO', title: 'KÖNIG DES OSTENS', sub: 'DIE PIPA, DIE DAS LAND BESCHÜTZT', kanji: '東', col: '#f2ead8',
    look: { skin: '#f2e4d0', outfit: '#d8d0c0', accent: '#ffd36b', weapon: 'faust' }, pal: { g3: '#a8a090', g4: '#4a443a', jade: '#ffffff', boot: '#4a443a' } },
  { name: 'GUANGMU', title: 'KÖNIG DES WESTENS', sub: 'DIE SCHLANGE UND DIE PERLE', kanji: '西', col: '#ff5a3a',
    look: { skin: '#c8402a', outfit: '#8a1a1a', accent: '#ffd36b', weapon: 'faust' }, pal: { g3: '#8a1a1a', g4: '#3a0a0a', jade: '#ff5a3a', boot: '#3a0a0a' } },
  { name: 'DUOWEN', title: 'KÖNIG DES NORDENS', sub: 'DER SCHIRM, DER ALLES HÖRT', kanji: '北', col: '#3ad0a8',
    look: { skin: '#3a8a6a', outfit: '#1a4a3a', accent: '#ffd36b', weapon: 'faust' }, pal: { g3: '#1a4a3a', g4: '#0a2018', jade: '#3ad0a8', boot: '#0a2018' } },
];
for (const K of KINGS) K.look = Object.assign({ name: '', race: 'mensch', hair: '#14121a', armor: 'koenigsruestung' }, K.look);
function drawKing(ctx, i, x, y, f, rig, o, s) {
  Object.assign(KPAL, KPAL_BASE, KINGS[i].pal);
  drawBig(ctx, x, y, f, rig, KINGS[i].look, o, s);
  Object.assign(KPAL, KPAL_BASE);
  if (o.tint) return;
  const hx = x + f * 6 * s, hy = y - 22 * s;                           // Zeichen der Könige
  if (i === 1) {                                                       // Pipa vor der Brust
    vbox(ctx, hx - 5, hy - 4, 11, 13, '#a8682a', 4); vbox(ctx, hx - 3, hy - 2, 7, 9, '#d8a050', 3);
    ctx.fillStyle = '#5a3414'; ctx.fillRect(Math.round(hx), Math.round(hy - 16), 2, 13);
    ctx.fillStyle = '#f2ead8'; for (let k = 0; k < 4; k++) ctx.fillRect(Math.round(hx - 1 + k), Math.round(hy - 12), 1, 18);
  }
  if (i === 2) {                                                       // Perle in der Hand, Schlange um den Arm
    softGlow(ctx, hx + f * 4, hy - 4, 10, '255,90,58', 0.3);
    vbox(ctx, hx + f * 4 - 3, hy - 7, 6, 6, '#ff5a3a', 3); ctx.fillStyle = '#ffd36b'; ctx.fillRect(Math.round(hx + f * 4 - 1), Math.round(hy - 6), 2, 2);
    for (let k = 0; k < 8; k++) vbox(ctx, x - f * (2 - k) * s - 2, y - (16 + Math.sin(k + G.frame * 0.1) * 3) * s, 4, 3, k % 3 ? '#5a7a3a' : '#a8302a', 1);
  }
  if (i === 3) {                                                       // Schirm über dem Kopf
    const ux = x + f * 2 * s, uy = y - 52 * s, open = o.umbrella ? 1 : 0.5, w = Math.round(18 * s * open);
    ctx.fillStyle = '#5a3414'; ctx.fillRect(Math.round(ux), Math.round(uy), 1, Math.round(26 * s));
    for (let k = -w; k <= w; k++) { const hh = Math.round(6 * (1 - (k / (w + 1)) ** 2)); ctx.fillStyle = (k >> 2) % 2 ? '#1a6a4a' : '#3ad0a8'; ctx.fillRect(Math.round(ux + k), Math.round(uy - hh), 1, hh + 1); }
    ctx.fillStyle = '#ffd36b'; ctx.fillRect(Math.round(ux - w), Math.round(uy), w * 2 + 1, 1);
  }
}

class HimmelsKoenige extends BeastBoss {
  constructor(x, y) {
    super(x, y, { kind: 'koenige', name: 'Die vier Himmelskönige', title: 'DIE VIER HIMMELSKÖNIGE', sub: 'WÄCHTER DER VIER RICHTUNGEN',
      rage: [KINGS[0].title, KINGS[0].sub], w: 18, h: 54, hp: 3200, maxHp: 3200, poiseMax: 110,
      colors: ['#ffd36b', '#3ad0a8', '#ffffff'], rig: clonePose(HERO_POSES.idle), k: 0, swapT: 0, home: x, combo: 0, cutKind: 'koenige' });
    this.look = KINGS[0].look;
  }
  sp(n) { return Math.round(n * (1 - this.k * 0.06)); }
  ai() {
    if (this.intro) { this.vx *= 0.8; this.facePlayer(); return; }
    if (this.swapT > 0) return this.swapTick();
    if (this.active && this.stagger <= 0 && this.mode === 'walk' && this.k < 3 && this.hp < this.maxHp * (1 - (this.k + 1) / 4)) {
      this.swapT = 90; this.vx = 0; this.vy = 0; this.fly = true;
      G.effects = G.effects.filter(e => !(e instanceof Darkness || e instanceof SoundWave || e instanceof SerpentStrike));
      return;
    }
    super.ai();
  }
  swapTick() {
    this.swapT--; this.fly = true; this.hitDone = true;
    if (this.swapT > 45) { this.vy = -4; if (this.t % 2 === 0) cloudPuff(this.x, this.y + 4, 1); }
    if (this.swapT === 45) {
      this.k++; this.look = KINGS[this.k].look; this.x = clamp(this.home + (this.k % 2 ? -60 : 60), 40, LEVEL.w - 40); this.y = 12 * TILE - 140;
      this.phase = this.k + 1; this.rage = [KINGS[this.k].title, KINGS[this.k].sub]; this.poise = 0;
    }
    if (this.swapT < 45) { this.vy = 5; if (this.y >= 12 * TILE - 2) { this.y = 12 * TILE; this.vy = 0; } }
    if (this.swapT === 0) { this.fly = false; G.shake = Math.max(G.shake, 8); FX.dust(this.x, this.y, 14); this.go('rec', 30); }
  }
  think(P) {
    const d = Math.abs(P.x - this.x), K = this.k;
    switch (this.mode) {
      case 'walk': {
        this.facePlayer();
        const want = K === 0 ? 40 : 110, dir = d > want + 20 ? 1 : d < want - 20 ? -1 : 0;
        this.vx += (this.facing * dir * 1.3 - this.vx) * 0.1;
        if (this.cd <= 0) this.pick(d);
        break;
      }
      // Süden: Schwert
      case 'slashWind': this.vx *= 0.7; if (--this.mt <= 0) { this.facePlayer(); this.go('slash', 12); this.vx = this.facing * 4.4; } break;
      case 'slash':
        this.attackBox(-6, -50, 48, 50, 13, 3, -2.4); this.vx *= 0.85;
        if (--this.mt <= 0) { if (++this.combo < 3) { this.facePlayer(); this.go('slash', 12); this.vx = this.facing * 3.6; } else { this.combo = 0; this.go('rec', this.sp(32)); } }
        break;
      case 'arcWind':
        this.vx *= 0.7;
        if (this.mt === 10 || (this.phase >= 1 && this.mt === 2)) G.effects.push(new EnemyShot(this.x + this.facing * 14, this.y - (this.mt === 10 ? 30 : 12), this.facing * 4.4, 0, 12, '#6a9aff'));
        if (--this.mt <= 0) this.go('rec', this.sp(30));
        break;
      case 'leapWind': this.vx *= 0.6; if (--this.mt <= 0) { this.facePlayer(); this.vy = -7.4; this.onGround = false; this.vx = clamp((P.x - this.x) / 30, -5, 5); this.go('leap', 80); } break;
      case 'leap':
        if (this.vy > 0) this.attackBox(-12, -54, 42, 54, 15, 3, -4);
        if (this.onGround || --this.mt <= 0) {
          G.shake = Math.max(G.shake, 8); FX.dust(this.x, this.y, 12);
          G.effects.push(new BeastWave(this.x, this.y, 1, 3.2, ['#6a9aff', '#ffffff']), new BeastWave(this.x, this.y, -1, 3.2, ['#6a9aff', '#ffffff']));
          this.go('rec', this.sp(36));
        }
        break;
      // Osten: Pipa
      case 'strumWind':
        this.vx *= 0.6;
        if (this.mt % 26 === 0 && this.mt < 80) { const hi = (this.mt / 26) % 2 === 1; G.effects.push(new SoundWave(this.x, this.y, 1, hi), new SoundWave(this.x, this.y, -1, hi)); FX.burst(this.x + this.facing * 6, this.y - 30, ['#f2ead8', '#ffffff'], 6, 1.4, 1, 14, 0); }
        if (--this.mt <= 0) this.go('rec', this.sp(30));
        break;
      case 'chordWind':
        this.vx *= 0.6;
        if (this.mt % 12 === 0 && this.mt < 60) { const x = P.x + (Math.random() * 60 - 30); G.effects.push(new EnemyShot(x, P.y - 130, 0, 3.4, 10, '#f2ead8')); }
        if (--this.mt <= 0) this.go('rec', this.sp(30));
        break;
      // Westen: Perle und Schlange
      case 'pearlWind':
        this.vx *= 0.6;
        if (this.mt === 20) { G.effects.push(new PearlShot(this.x + this.facing * 10, this.y - 34)); if (this.hp < this.maxHp * 0.36) G.effects.push(new PearlShot(this.x - this.facing * 10, this.y - 40)); }
        if (--this.mt <= 0) this.go('rec', this.sp(40));
        break;
      case 'serpentWind':
        this.vx *= 0.6;
        if (this.mt === 40) G.effects.push(new SerpentStrike(this.x + this.facing * 10, this.y, this.facing, 190));
        if (--this.mt <= 0) this.go('rec', this.sp(36));
        break;
      // Norden: Schirm
      case 'umbrellaWind':
        this.vx *= 0.6;
        if (this.mt === 40) { G.effects.unshift(new Darkness(260)); G.shake = Math.max(G.shake, 4); }
        if (this.mt < 40 && this.mt % 8 === 0) { const x = clamp(P.x + (Math.random() * 120 - 60), 20, LEVEL.w - 20); G.effects.push(new RockFall(x, groundBelow(x, P.y - 30), 10)); }
        if (--this.mt <= 0) this.go('rec', this.sp(30));
        break;
      case 'spinWind': this.vx *= 0.6; if (--this.mt <= 0) { this.facePlayer(); this.go('spin', 60); } break;
      case 'spin':
        this.vx = this.facing * 4.6; this.attackBox(-16, -54, 48, 54, 12, 3.4, -3);
        if (this.mt % 12 === 0) this.hitDone = false;
        if (this.wall || --this.mt <= 0) { this.vx = 0; this.go('rec', this.sp(40)); }
        break;
      default: this.mode = 'walk';
    }
  }
  pick(d) {
    const r = Math.random(), K = this.k;
    if (K === 0) return d < 70 && r < 0.5 ? this.go('slashWind', this.sp(18)) : r < 0.75 ? this.go('arcWind', 26) : this.go('leapWind', 20);
    if (K === 1) return r < 0.55 ? this.go('strumWind', 84) : this.go('chordWind', 66);
    if (K === 2) return r < 0.5 ? this.go('pearlWind', 40) : this.go('serpentWind', 56);
    if (!G.effects.some(e => e instanceof Darkness) && r < 0.45) return this.go('umbrellaWind', 76);
    return this.go('spinWind', 26);
  }
  die() {
    Enemy.prototype.die.call(this);
    FX.burst(this.x, this.y - 30, ['#ffd36b', '#3ad0a8', '#ff5a3a', '#6a9aff', '#ffffff'], 90, 4, 2, 60);
    G.shake = 14; G.hitstop = 20;
    G.effects = G.effects.filter(e => !(e instanceof Darkness || e instanceof SoundWave || e instanceof SerpentStrike || e instanceof PearlShot || e instanceof RockFall || e instanceof BeastWave));
    Himmel.won('koenige');
  }
  targetPose() {
    const m = this.mode;
    if (this.intro || this.swapT > 0) return HERO_POSES.cheer;
    if (m === 'roar') return HERO_POSES.cheer;
    if (m === 'kneel' || this.stagger > 0) return HERO_POSES.land;
    if (m === 'slashWind' || m === 'leapWind' || m === 'spinWind') return HERO_POSES.wpBack;
    if (m === 'slash') return this.combo % 2 ? HERO_POSES.wpCrossBack : HERO_POSES.wpDownFwd;
    if (m === 'arcWind') return this.mt > 10 ? HERO_POSES.wpBack : HERO_POSES.wpFwd;
    if (m === 'leap') return this.vy < 0 ? HERO_POSES.wpAirUp : HERO_POSES.wpAirDown;
    if (m === 'strumWind' || m === 'chordWind') return (this.t >> 3) % 2 ? HERO_POSES.palm : HERO_POSES.guard;
    if (m === 'pearlWind') return HERO_POSES.palm;
    if (m === 'serpentWind') return HERO_POSES.jab;
    if (m === 'umbrellaWind') return HERO_POSES.cheer;
    if (m === 'spin') return heroPose('spin', this.t);
    return heroPose(Math.abs(this.vx) > 0.4 ? 'run' : 'idle', this.t);
  }
  drawBody(ctx, x, white) {
    if (this.hidden) return;
    if (!white) {                                                     // die wartenden Könige auf Wolken
      for (let i = 0; i < 4; i++) {
        if (i === this.k) continue;
        const cx = this.home + (i - 1.5) * 70, cy = 12 * TILE - 120 + Math.sin(G.frame * 0.03 + i) * 3, past = i < this.k;
        ctx.globalAlpha = past ? 0.3 : 0.75;
        for (let c = 0; c < 4; c++) vbox(ctx, cx - 16 + c * 8, cy - 2 + (c % 2), 12, 6, '#fff6ee', 3);
        drawKing(ctx, i, cx, cy, cx < this.home ? 1 : -1, HERO_POSES.idle, { grounded: true, t: G.frame }, 0.9);
        ctx.globalAlpha = 1;
      }
      softGlow(ctx, x, this.y - 30, 40, '255,214,110', 0.14);
      if (this.fly) for (let c = 0; c < 4; c++) vbox(ctx, x - 18 + c * 9, this.y - 2 + (c % 2), 13, 6, '#fff6ee', 3);
    }
    drawKing(ctx, this.k, x, this.y, this.facing, this.rig, { tint: white, grounded: this.onGround, vx: this.vx, vy: this.vy, t: this.t, umbrella: this.mode === 'umbrellaWind' }, 1.35);
  }
}

class NezhaBoss extends BeastBoss {
  constructor(x, y) {
    super(x, y, { kind: 'nezha', name: NEZHA, title: 'NEZHA', sub: 'DER LOTUSPRINZ AUF DEN FEUERRÄDERN',
      rage: ['DREI KÖPFE, SECHS ARME', 'DER LOTUS BRENNT'], w: 12, h: 34, hp: 2600, maxHp: 2600, poiseMax: 90,
      colors: ['#d0202a', '#ffd36b', '#ffffff'], rig: clonePose(HERO_POSES.idle), look: NEZHA_LOOK, combo: 0 });
  }
  think(P) {
    const d = Math.abs(P.x - this.x);
    if (this.mode !== 'skyDive' && this.mode !== 'skyUp') this.fly = false;
    if (Math.abs(this.vx) > 3 && this.onGround && this.t % 3 === 0) G.effects.push(new FireTrail(this.x - this.facing * 4, this.y));
    switch (this.mode) {
      case 'walk': {
        this.facePlayer();
        const dir = d > 70 ? 1 : d < 40 ? -1 : 0;
        this.vx += (this.facing * dir * 2.4 - this.vx) * 0.12;
        if (this.cd <= 0) this.pick(d);
        break;
      }
      case 'wheelWind': this.vx *= 0.7; if (--this.mt <= 0) { this.facePlayer(); this.go('wheel', 50); } break;
      case 'wheel':
        this.vx = this.facing * 6.4; this.attackBox(-8, -34, 28, 34, 11, 3.4, -3);
        if (this.wall || --this.mt <= 0) { this.vx = -this.facing * 1.5; this.go('rec', this.sp(26)); }
        break;
      case 'ringWind': this.vx *= 0.7; if (this.mt === 6) { G.effects.push(new RingShot(this, this.facing)); if (this.phase >= 2) G.effects.push(new RingShot(this, -this.facing)); } if (--this.mt <= 0) this.go('rec', this.sp(40)); break;
      case 'sashWind': this.vx *= 0.7; if (--this.mt <= 0) { this.facePlayer(); this.go('sash', 16); } break;
      case 'sash': {
        const len = Math.min(120, (16 - this.mt) * 15);
        this.sashLen = len; this.attackBox(0, -30, len, 10, 10, 2.4, -3.6); this.vx *= 0.8;
        if (--this.mt <= 0) { this.sashLen = 0; this.go('rec', this.sp(28)); }
        break;
      }
      case 'spearWind': this.vx *= 0.7; if (--this.mt <= 0) { this.facePlayer(); this.combo = 0; this.go('spear', 10); this.vx = this.facing * 4; } break;
      case 'spear':
        this.attackBox(0, -30, 44, 12, 11, 3, -2); if (this.phase >= 2) { this.attackBox(0, -54, 36, 22, 11, 2, -4); this.attackBox(0, -12, 40, 12, 11, 3, -1); }
        this.vx *= 0.85;
        if (--this.mt <= 0) { if (++this.combo < 3) { this.facePlayer(); this.go('spear', 10); this.vx = this.facing * 3.4; this.hitDone = false; } else this.go('rec', this.sp(30)); }
        break;
      case 'skyUp':
        this.fly = true; this.vy += (-3 - this.vy) * 0.2; this.vx += (clamp((P.x - this.x) * 0.05, -3, 3) - this.vx) * 0.1;
        if (this.t % 2 === 0) FX.burst(this.x, this.y + 2, ['#ff7a2a', '#ffd36b'], 2, 0.6, 1, 14, 0.02);
        if (--this.mt <= 0) { this.facePlayer(); this.go('skyDive', 60); this.vx = clamp((P.x - this.x) / 16, -6, 6); this.vy = 8; }
        break;
      case 'skyDive':
        this.fly = true; this.vy = 8.5; this.attackBox(-10, -34, 32, 36, 14, 3, -4);
        if (this.t % 2 === 0) FX.burst(this.x, this.y - 10, ['#ff7a2a', '#ffd36b', '#d0202a'], 3, 0.8, 1, 16, -0.02);
        if (this.onGround || this.y >= groundBelow(this.x, this.y - 30) - 1 || --this.mt <= 0) {
          this.fly = false; G.shake = Math.max(G.shake, 9); FX.burst(this.x, this.y - 6, ['#ff7a2a', '#ffd36b', '#ffffff'], 30, 3, 2, 26);
          for (let i = -3; i <= 3; i++) G.effects.push(new FireTrail(this.x + i * 12, this.y));
          this.go('rec', this.sp(40));
        }
        break;
      default: this.mode = 'walk';
    }
  }
  sp(n) { return Math.round(n * (this.phase >= 2 ? 0.75 : 1)); }
  pick(d) {
    const r = Math.random();
    if (this.phase >= 2 && r < 0.2) return this.go('skyUp', 40);
    if (d < 60 && r < 0.45) return this.go('spearWind', this.sp(16));
    if (r < 0.6) return this.go('wheelWind', this.sp(22));
    if (r < 0.8) return this.go('ringWind', 20);
    return this.go('sashWind', this.sp(18));
  }
  die() {
    Enemy.prototype.die.call(this);
    FX.burst(this.x, this.y - 20, ['#d0202a', '#ffd36b', '#ff7a2a', '#ffffff'], 70, 4, 2, 50); G.shake = 12; G.hitstop = 18;
    G.effects = G.effects.filter(e => !(e instanceof FireTrail || e instanceof RingShot));
    Himmel.won('nezha');
  }
  targetPose() {
    const m = this.mode;
    if (this.intro) return HERO_POSES.idle;
    if (m === 'roar') return HERO_POSES.cheer;
    if (m === 'kneel' || this.stagger > 0) return HERO_POSES.land;
    if (m === 'wheel') return HERO_POSES.dash;
    if (m === 'ringWind') return this.mt > 6 ? HERO_POSES.wpBack : HERO_POSES.palm;
    if (m === 'sashWind' || m === 'sash') return m === 'sash' ? HERO_POSES.palm : HERO_POSES.windup;
    if (m === 'spearWind') return HERO_POSES.wpThrustWind;
    if (m === 'spear') return HERO_POSES.wpThrust;
    if (m === 'skyUp') return HERO_POSES.wpAirUp;
    if (m === 'skyDive') return HERO_POSES.wpAirDown;
    return heroPose(!this.onGround ? 'jump' : Math.abs(this.vx) > 0.4 ? 'run' : 'idle', this.t);
  }
  drawBody(ctx, x, white) {
    const f = this.facing, y = this.y, o = { tint: white, grounded: true, vx: this.vx, vy: this.vy, t: this.t };
    if (!white) {
      softGlow(ctx, x, y - 18, this.phase >= 2 ? 34 : 22, '255,120,40', this.phase >= 2 ? 0.28 : 0.16);
      // Huntian-Seidenband: lang und rot, um die Schultern
      const len = this.sashLen || 0;
      if (len > 0) { ctx.fillStyle = '#d0202a'; for (let i = 0; i < len; i += 2) ctx.fillRect(Math.round(x + f * (6 + i)), Math.round(y - 26 + Math.sin(i * 0.12 + this.t * 0.3) * 3), 2, 3); }
      else for (let i = 0; i < 22; i++) { ctx.fillStyle = i % 5 ? '#d0202a' : '#ff5a5a'; ctx.fillRect(Math.round(x - f * (4 + i)), Math.round(y - 30 + i * 0.6 + Math.sin(i * 0.4 + this.t * 0.15) * 3), 2, 2); }
      if (this.phase >= 2) {                                          // drei Köpfe, sechs Arme: Geisterbilder
        const r2 = clonePose(this.rig); r2.aB = [r2.aB[0] - 50, r2.aB[1] - 30]; r2.aF = [r2.aF[0] + 40, r2.aF[1] + 20];
        ctx.globalAlpha = 0.45;
        drawHero(ctx, x - 5, y - 1, f, r2, this.look, Object.assign({}, o, { tint: '#ff7a2a' }));
        drawHero(ctx, x + 5, y - 1, f, r2, this.look, Object.assign({}, o, { tint: '#ffd36b' }));
        ctx.globalAlpha = 1;
      }
    }
    drawHero(ctx, x, y, f, this.rig, this.look, o);
    if (white) return;
    for (const dx of [-4, 4]) {                                       // Wind-Feuer-Räder unter den Füßen
      const wx = Math.round(x + dx), wy = Math.round(y - 3), a = this.t * 0.6;
      ctx.fillStyle = '#ffd36b'; for (let i = 0; i < 8; i++) { const an = a + i * Math.PI / 4; ctx.fillRect(wx + Math.round(Math.cos(an) * 3), wy + Math.round(Math.sin(an) * 3), 1, 1); }
      ctx.fillStyle = (this.t >> 2) % 2 ? '#ff7a2a' : '#d0202a'; ctx.fillRect(wx - 1, wy - 5, 2, 3);
    }
    ctx.fillStyle = '#ffd36b'; ctx.fillRect(Math.round(x - 3), Math.round(y - 29), 6, 1);   // Qiankun-Ring am Hals
  }
}

class ErlangBoss extends BeastBoss {
  constructor(x, y) {
    super(x, y, { kind: 'erlang', name: ERLANG, title: 'ERLANG SHEN', sub: 'DAS DRITTE AUGE SIEHT ALLES',
      rage: ['DAS HIMMELSAUGE ÖFFNET SICH', 'XIAOTIAN, FASS!'], w: 14, h: 42, hp: 3000, maxHp: 3000, poiseMax: 110,
      colors: ['#c8d0dc', '#ffd36b', '#3a6ad0'], rig: clonePose(HERO_POSES.idle), look: ERLANG_LOOK, combo: 0 });
  }
  hound() { return G.enemies.find(e => e instanceof Xiaotian && !e.dead); }
  think(P) {
    const d = Math.abs(P.x - this.x);
    switch (this.mode) {
      case 'walk': {
        this.facePlayer();
        const dir = d > 80 ? 1 : d < 46 ? -1 : 0;
        this.vx += (this.facing * dir * 1.6 - this.vx) * 0.1;
        if (this.cd <= 0) this.pick(d);
        break;
      }
      case 'bladeWind': this.vx *= 0.7; if (--this.mt <= 0) { this.facePlayer(); this.combo = 0; this.go('blade', 12); this.vx = this.facing * 4; } break;
      case 'blade':
        this.attackBox(-10, -44, 52, 44, 13, 3, -2.4); this.vx *= 0.85;
        if (--this.mt <= 0) { if (++this.combo < 3) { this.facePlayer(); this.go('blade', 12); this.vx = this.facing * 3.4; } else this.go('rec', this.sp(30)); }
        break;
      case 'eyeWind':
        this.vx *= 0.6;
        if (this.mt === 50) G.effects.push(new EyeBeam(this, P.x, P.y - 20, 36, 0));
        if (this.phase >= 2 && this.mt === 26) G.effects.push(new EyeBeam(this, P.x, P.y - 20, 30, 0));
        if (--this.mt <= 0) this.go('rec', this.sp(30));
        break;
      case 'sweepWind':
        this.vx *= 0.5;
        if (this.mt === 70) { const up = -Math.PI / 2 + this.facing * 0.5; G.effects.push(new EyeBeam(this, this.x + Math.cos(up) * 100, this.y - this.h + Math.sin(up) * 100, 40, this.facing * 0.035)); }
        if (--this.mt <= 0) this.go('rec', this.sp(40));
        break;
      case 'houndWind':
        this.vx *= 0.6;
        if (this.mt === 10) { const h = new Xiaotian(this.x - this.facing * 20, this.y); h.facing = this.facing; h.awake = true; G.enemies.push(h); FX.burst(h.x, h.y - 8, ['#2a2a34', '#ffd36b'], 16, 2, 2, 20, -0.02); FX.num(h.x, h.y - 24, 'XIAOTIAN!', '#ffd36b'); }
        if (--this.mt <= 0) this.go('rec', 20);
        break;
      case 'diveWind': this.vx *= 0.6; if (--this.mt <= 0) { this.facePlayer(); this.vy = -7; this.onGround = false; this.vx = clamp((P.x - this.x) / 30, -5, 5); this.go('dive', 80); } break;
      case 'dive':
        if (this.vy > 0) this.attackBox(-10, -44, 36, 44, 14, 3, -4);
        if (this.onGround || --this.mt <= 0) { G.shake = Math.max(G.shake, 7); FX.dust(this.x, this.y, 10); G.effects.push(new BeastWave(this.x, this.y, 1, 3.2, ['#c8d0dc', '#ffffff']), new BeastWave(this.x, this.y, -1, 3.2, ['#c8d0dc', '#ffffff'])); this.go('rec', this.sp(34)); }
        break;
      default: this.mode = 'walk';
    }
  }
  pick(d) {
    const r = Math.random();
    if (!this.hound() && (this.phase >= 2 ? r < 0.35 : r < 0.15)) return this.go('houndWind', 24);
    if (this.phase >= 2 && r < 0.5) return this.go('sweepWind', 80);
    if (d < 70 && r < 0.55) return this.go('bladeWind', this.sp(18));
    if (r < 0.8) return this.go('eyeWind', 60);
    return this.go('diveWind', 18);
  }
  die() {
    Enemy.prototype.die.call(this);
    FX.burst(this.x, this.y - 20, ['#c8d0dc', '#ffd36b', '#3a6ad0', '#ffffff'], 70, 4, 2, 50); G.shake = 12; G.hitstop = 18;
    G.effects = G.effects.filter(e => !(e instanceof EyeBeam || e instanceof BeastWave));
    for (const e of G.enemies) if (e instanceof Xiaotian) e.die();
    Himmel.won('erlang');
  }
  targetPose() {
    const m = this.mode;
    if (this.intro) return HERO_POSES.idle;
    if (m === 'roar' || m === 'houndWind') return HERO_POSES.cheer;
    if (m === 'kneel' || this.stagger > 0) return HERO_POSES.land;
    if (m === 'bladeWind' || m === 'diveWind') return HERO_POSES.wpBack;
    if (m === 'blade') return this.combo % 2 ? HERO_POSES.wpSweep : HERO_POSES.wpDownFwd;
    if (m === 'eyeWind' || m === 'sweepWind') return HERO_POSES.guard;
    if (m === 'dive') return this.vy < 0 ? HERO_POSES.wpAirUp : HERO_POSES.wpAirDown;
    return heroPose(Math.abs(this.vx) > 0.4 ? 'run' : 'idle', this.t);
  }
  drawBody(ctx, x, white) {
    if (!white) {
      softGlow(ctx, x, this.y - 24, 26, '200,208,220', 0.14);
      if (this.mode === 'eyeWind' || this.mode === 'sweepWind' || this.phase >= 2) softGlow(ctx, x + this.facing * 4, this.y - this.h + 6, 10 + Math.sin(this.t * 0.3) * 2, '255,211,107', 0.5);
    }
    drawHero(ctx, x, this.y, this.facing, this.rig, this.look, { tint: white, grounded: this.onGround, vx: this.vx, vy: this.vy, t: this.t });
  }
}

class ZhongKuiBoss extends BeastBoss {
  constructor(x, y) {
    super(x, y, { kind: 'zhongkui', name: KUI, title: 'ZHONG KUI', sub: 'DER JÄGER ALLER DÄMONEN',
      rage: ['DER DÄMONENJÄGER ERWACHT', 'ER HAT DEN WEIN AUSGETRUNKEN'], w: 20, h: 56, hp: 2800, maxHp: 2800, poiseMax: 120,
      colors: ['#c8202a', '#1a1420', '#ffd36b'], rig: clonePose(HERO_POSES.idle), look: KUI_LOOK, combo: 0 });
  }
  think(P) {
    const d = Math.abs(P.x - this.x);
    switch (this.mode) {
      case 'walk': {
        this.facePlayer();
        const sway = Math.sin(this.t * 0.07) * 0.8;                     // er torkelt
        const dir = d > 60 ? 1 : d < 30 ? -1 : 0;
        this.vx += (this.facing * dir * 1.3 + sway - this.vx) * 0.08;
        if (this.cd <= 0) this.pick(d);
        break;
      }
      case 'sweepWind': this.vx *= 0.6; if (--this.mt <= 0) { this.facePlayer(); this.combo = 0; this.go('sweep', 14); this.vx = this.facing * 3.6; } break;
      case 'sweep':
        this.attackBox(-24, -60, 72, 60, 15, 3.6, -3); this.vx *= 0.85;
        if (this.mt === 10) FX.burst(this.x + this.facing * 30, this.y - 30, ['#d8dce4', '#ffffff'], 6, 2, 1, 12, 0);
        if (--this.mt <= 0) { if (++this.combo < (this.phase >= 2 ? 3 : 2)) { this.facePlayer(); this.go('sweep', 14); this.vx = this.facing * 3; } else this.go('rec', this.sp(36)); }
        break;
      case 'batsWind':
        this.vx *= 0.6;
        if (this.mt === 14) for (let i = 0; i < (this.phase >= 2 ? 7 : 5); i++) G.effects.push(new BatShot(this.x, this.y - 46, i));
        if (--this.mt <= 0) this.go('rec', this.sp(40));
        break;
      case 'drunkWind': this.vx *= 0.6; if (--this.mt <= 0) { this.dashes = 3; this.facePlayer(); this.go('drunk', 22); } break;
      case 'drunk':
        this.vx = this.facing * 5.2; this.attackBox(-10, -56, 36, 56, 12, 3, -2.6);
        if (this.t % 3 === 0) FX.burst(this.x, this.y - 40, ['#ffd36b', '#ffffff'], 1, 0.4, 1, 12, -0.02);
        if (this.wall || --this.mt <= 0) {
          this.vx = 0;
          if (--this.dashes > 0) { this.facePlayer(); if (Math.random() < 0.3) this.facing *= -1; this.go('drunk', 22); this.hitDone = false; FX.num(this.x, this.y - 66, 'HICKS', '#ffd36b'); }
          else this.go('rec', this.sp(40));
        }
        break;
      case 'sealWind':
        this.vx *= 0.5;
        if (this.mt === 30) { G.effects.push(new KuiSeal(P.x, groundBelow(P.x, P.y - 30))); if (this.phase >= 2) { const x2 = clamp(P.x + (Math.random() < 0.5 ? -60 : 60), 20, LEVEL.w - 20); G.effects.push(new KuiSeal(x2, groundBelow(x2, P.y - 30))); } }
        if (--this.mt <= 0) this.go('rec', this.sp(30));
        break;
      default: this.mode = 'walk';
    }
  }
  pick(d) {
    const r = Math.random();
    if (d < 80 && r < 0.45) return this.go('sweepWind', this.sp(22));
    if (r < 0.6) return this.go('sealWind', 46);
    if (r < 0.8) return this.go('batsWind', 30);
    return this.go('drunkWind', this.sp(20));
  }
  die() {
    Enemy.prototype.die.call(this);
    FX.burst(this.x, this.y - 30, ['#c8202a', '#1a1420', '#ffd36b', '#ffffff'], 80, 4, 2, 50); G.shake = 12; G.hitstop = 18;
    G.effects = G.effects.filter(e => !(e instanceof BatShot || e instanceof KuiSeal));
    Himmel.won('zhongkui');
  }
  targetPose() {
    const m = this.mode;
    if (this.intro) return HERO_POSES.idle;
    if (m === 'roar') return HERO_POSES.cheer;
    if (m === 'kneel' || this.stagger > 0) return HERO_POSES.land;
    if (m === 'sweepWind' || m === 'drunkWind') return HERO_POSES.wpBack;
    if (m === 'sweep') return this.combo % 2 ? HERO_POSES.wpCrossBack : HERO_POSES.wpSweep;
    if (m === 'batsWind') return HERO_POSES.palm;
    if (m === 'sealWind') return HERO_POSES.wpUp;
    if (m === 'drunk') return HERO_POSES.dash;
    return heroPose(Math.abs(this.vx) > 0.4 ? 'run' : 'idle', this.t);
  }
  drawBody(ctx, x, white) {
    const s = 1.4, f = this.facing, y = this.y, sway = this.mode === 'walk' ? Math.sin(this.t * 0.07) * 1.5 : 0;
    if (!white) softGlow(ctx, x, y - 34, 34, '200,32,42', this.phase >= 2 ? 0.26 : 0.14);
    drawBig(ctx, x + sway, y, f, this.rig, this.look, { tint: white, grounded: this.onGround, vx: this.vx, vy: this.vy, t: this.t }, s);
    if (white) return;
    const hx = x + sway + f * 1 * s, hy = y - 36 * s;
    ctx.fillStyle = '#0e0c12';                                       // wilder schwarzer Bart
    for (let i = 0; i < 9; i++) ctx.fillRect(Math.round(hx + f * (i - 3)), Math.round(hy + 6), 1, 5 + (i * 7) % 5 + Math.round(Math.sin(this.t * 0.1 + i) * 1));
    vbox(ctx, hx - 7, hy - 11, 14, 5, '#1a1420', 1);                 // Gelehrtenhut mit Flügeln
    ctx.fillStyle = '#1a1420'; ctx.fillRect(Math.round(hx - 12), Math.round(hy - 9), 5, 1); ctx.fillRect(Math.round(hx + 7), Math.round(hy - 9), 5, 1);
    ctx.fillStyle = '#ffd36b'; ctx.fillRect(Math.round(hx - 1), Math.round(hy - 10), 2, 2);
    // Kürbis am Gürtel, natürlich mit Wein
    drawGourd(ctx, Math.round(x + sway - f * 8), Math.round(y - 24 * s), '#c8a060', f);
  }
}

// Vor dem Gespräch warten alle Bosse ruhig
for (const C of [NezhaBoss, ErlangBoss, ZhongKuiBoss]) {
  const ai0 = C.prototype.ai;
  C.prototype.ai = function () { if (this.intro) { this.vx *= 0.8; this.facePlayer(); return; } ai0.call(this); };
}

// ============================================================
//  Quests
// ============================================================
const HM_QUESTS = {
  h1: { line: 'himmel', part: 1, from: 'event', name: 'Haftbefehl',
    desc: 'Der Jadekaiser hat gehört, dass wieder ein Affe in der Rüstung des Großen Weisen herumläuft. Er schickt seine Wächter.',
    goals: [{ t: 'visit', room: 'blumengipfel', text: 'Steig hinauf zum Blumenfruchtgipfel' }, { t: 'koenige', text: 'Besiege die vier Himmelskönige' }],
    reward: { xp: 6000, pts: 2, label: 'Der Himmel steht offen', fn: out => Himmel.openHeaven(out) },
    intro: [[TAIBAI, 'Ähem. Ähem! Hört mich jemand? Hier spricht Taibai Jinxing, Bote des Jadekaisers.'],
      [TAIBAI, 'Der Kaiser lässt ausrichten: Ein Affe in der Rüstung des Großen Weisen hat ihm schon einmal den Palast verwüstet. Ein zweites Mal wird es nicht geben.'],
      [TAIBAI, 'Komm bitte auf den Gipfel und lass dich höflich verhaften. Danke.']],
    outro: [[TAIBAI, 'Oh je. Oh je oh je. Alle vier. Der Kaiser wird das nicht gern hören.'],
      [TAIBAI, 'Weißt du was? Ich sage ihm, du bist eingeladen. Dann muss er dich empfangen. Über dem Gipfel führt ein Wolkenpfad zum Südtor.'],
      [TAIBAI, 'Und hier, eine Himmelsfeder. Damit kommst du auch über den Kunlun hinauf. Benimm dich, ja?']] },
  h2: { line: 'himmel', part: 2, from: 'npc', name: 'Der Lotusprinz',
    desc: 'Am Südtor hält jemand Wache, der keine Einladungen liest.',
    goals: [{ t: 'visit', room: 'suedtor', text: 'Geh durch den Wolkenpfad zum Südtor' }, { t: 'nezha', text: 'Besiege Nezha' }],
    reward: { xp: 7000, pts: 2, it: 'feuerspeer', label: 'Wind-Feuer-Räder', fn: out => { if (Items.give('feuerraeder', true)) out.push('WIND-FEUER-RÄDER'); Himmel.key('erlangpfad'); } },
    outro: [[NEZHA, 'Pfff. Ich hab nur verloren, weil meine Räder noch kalt waren.'],
      [NEZHA, 'Na gut, na gut. Nimm den Speer. Ich hab sowieso noch zwei. Und die Räder, die kratzen eh.'],
      [NEZHA, 'Aber Erlang lässt dich nicht vorbei. Der hat ein drittes Auge, und sein Hund beißt. Hihi.']] },
  h3: { line: 'himmel', part: 3, from: 'npc', name: 'Das dritte Auge',
    desc: 'Erlang Shen, der Neffe des Jadekaisers, hat den alten Affenkönig einst gefangen. Er will sehen, ob du besser bist.',
    goals: [{ t: 'visit', room: 'erlangwacht', text: 'Geh nach rechts zu Erlangs Wacht' }, { t: 'erlang', text: 'Besiege Erlang Shen und Xiaotian' }],
    reward: { xp: 8000, pts: 2, it: 'erlangruestung', label: 'Weg zur Halle des Dämonenjägers', fn: out => Himmel.key('kuipfad') },
    outro: [[ERLANG, 'Genug. Mein Auge hat gesehen, was es sehen musste. Du bist kein Dieb, und du bist nicht er.'],
      [ERLANG, 'Nimm meine Rüstung. Sie hat schon einmal einen Affen gefangen. Vielleicht passt sie besser an einen, der keinen Ärger sucht.'],
      [ERLANG, 'Eins noch. Zhong Kui riecht etwas an dir. Geister. Er jagt alles, was nach Geist riecht. Geh zu ihm, bevor er zu dir kommt.']] },
  h4: { line: 'himmel', part: 4, from: 'npc', name: 'Der Dämonenjäger',
    desc: 'Zhong Kui jagt Dämonen und Geister. Die Geister in deinem Kürbis machen ihn misstrauisch.',
    goals: [{ t: 'visit', room: 'kuihalle', text: 'Geh in die Halle des Dämonenjägers' }, { t: 'zhongkui', text: 'Besiege Zhong Kui' }],
    reward: { xp: 9000, pts: 3, it: 'kuischwert', label: 'Siegel des Dämonenjägers', fn: out => { if (Items.give('kuisiegel', true)) out.push('SIEGEL DES DÄMONENJÄGERS'); } },
    outro: [[KUI, 'Hicks. Hah! Du schlägst wie einer, der weiß, was er tut. Und deine Geister... die sind brav. Sie folgen dir freiwillig.'],
      [KUI, 'Ein Geist, der freiwillig folgt, ist kein Dämon. Das ist ein Freund. Ich trinke auf deine Freunde.'],
      [KUI, 'Nimm mein Schwert und mein Siegel. Und wenn du je in die Unterwelt kommst: Sag ihnen, Zhong Kui schickt dich. Dann zittern sie.'],
      [TAIBAI, 'Der Jadekaiser lässt ausrichten, du bist ab sofort ein geachteter Gast des Himmels. Er ernennt dich zum... äh... Hüter der himmlischen Pferde.'],
      [TAIBAI, 'Das ist eine große Ehre! Wirklich! Der letzte Affe hat sich darüber nur ein bisschen aufgeregt.']] },
  mo1: { line: 'mond', part: 1, from: 'event', name: 'Der Jadehase',
    desc: "Im Mondpalast über dem Südtor lebt Chang'e mit ihrem Jadehasen. Der Hase sucht seinen Stößel.",
    goals: [{ t: 'talk', npc: 'change', text: "Sprich mit Chang'e im Mondpalast" },
      { t: 'kill', kind: 'himmelsgeneral', n: 4, text: 'Ein Himmelsgeneral hat den Stößel. Besiege Himmelsgeneräle' },
      { t: 'talk', npc: 'hase', text: 'Bring dem Jadehasen seinen Stößel zurück' }],
    reward: { xp: 3000, it: 'jadehase', label: 'Mondwein für den Kürbis', fn: out => { const D = Kuerbis.data(); if (D.lv && !D.brews.includes('mondwein')) { D.brews.push('mondwein'); out.push('MONDWEIN'); Save.write(); } } },
    outro: [[CHANGE, 'Er hüpft! Sieh nur, wie er hüpft. Danke dir.'],
      [CHANGE, 'Nimm diesen kleinen Hasen aus Mondjade. Und wenn du einen Kürbis trägst: Ich fülle dir etwas Osmanthuswein hinein.']] },
  mo2: { line: 'mond', part: 2, from: 'npc', name: 'Osmanthusduft',
    desc: "Chang'e vermisst den Duft der Osmanthusblüten, die früher bis zum Südtor wuchsen.",
    goals: [{ t: 'osmanthus', n: 5, text: 'Sammle Osmanthusblüten (Mondpalast, Südtor, Erlangs Wacht)' }, { t: 'talk', npc: 'change', text: "Bring die Blüten zu Chang'e" }],
    reward: { xp: 4000, pts: 2, hp: 15, label: 'Licht des Mondes' },
    intro: [[CHANGE, 'Riechst du das? Nein? Genau. Früher wuchs hier überall Osmanthus. Jetzt nur noch ein paar Blüten, verstreut bis zum Südtor.'],
      [CHANGE, 'Bringst du mir fünf? Sie leuchten ein wenig, wie kleine Monde.']],
    outro: [[CHANGE, 'Ahh. So hat es damals gerochen. Als ich noch unten war, bei ihm.'],
      [CHANGE, 'Mein Mann heißt Hou Yi. Der beste Bogenschütze der Welt. Er hat einmal neun Sonnen vom Himmel geschossen.'],
      [CHANGE, 'Wenn du ihn je triffst... sag ihm, der Mond ist noch da. Jede Nacht.']] },
};
for (const id in HM_QUESTS) { const Q = HM_QUESTS[id]; Q.id = id; if (!Q.reward.mon) Q.reward.mon = Math.max(30, Math.round(Q.reward.xp / 3 / 5) * 5); QUESTS[id] = Q; }
for (const line of ['himmel', 'mond']) for (const Q of Object.values(QUESTS).filter(o => o.line === line)) {
  Q.total = Object.values(QUESTS).filter(o => o.line === line).length;
  const nx = Object.values(QUESTS).find(o => o.line === line && o.part === Q.part + 1);
  Q.next = nx ? nx.id : undefined;
}
QUEST_TRIGGERS.push({ room: 'guanghan', q: 'mo1' });
for (const [id, name, tier, how, ok] of [
  ['koenigsbezwinger', 'Bezwinger der vier Richtungen', 'e', 'Die vier Himmelskönige besiegt.', () => Quests.done('h1')],
  ['lotusbrecher', 'Hat Nezhas Räder abgekühlt', 'e', 'Nezha besiegt.', () => Quests.done('h2')],
  ['drittes_auge', 'Vom dritten Auge gesehen', 'l', 'Erlang Shen besiegt.', () => Quests.done('h3')],
  ['pferdehueter', 'Hüter der himmlischen Pferde', 'l', 'Die Questline Aufruhr im Himmel abgeschlossen.', () => Quests.done('h4')],
  ['mondgast', 'Gast im Mondpalast', 's', "Chang'e die Osmanthusblüten gebracht.", () => Quests.done('mo2')],
]) TITLES.push({ id, name, tier, how, ok, col: TITLE_TIERS[tier].col });

// ---------- Geister für den Kürbis ----------
if (typeof SPIRITS !== 'undefined') {
  Object.assign(SPIRITS, {
    koenige: { name: 'Vier Himmelskönige', move: 'Vier Richtungen', col: '#3ad0a8', k: '天', text: 'Schwertwelle, Klangwelle, Perle und Nadelregen, schnell hintereinander.' },
    nezha: { name: 'Nezha', move: 'Feuerräder', col: '#d0202a', k: '哪', text: 'Rast auf Feuerrädern durch alles hindurch und lässt Feuer zurück.' },
    erlang: { name: 'Erlang Shen', move: 'Drittes Auge', col: '#c8d0dc', k: '楊', text: 'Ein Strahl aus dem dritten Auge fegt über alle Gegner vor dir.' },
    zhongkui: { name: 'Zhong Kui', move: 'Fledermausjagd', col: '#c8202a', k: '馗', text: 'Ein Schwerthieb, und ein Schwarm Fledermäuse jagt die Gegner.' },
  });
  const allyHit = (p, e, dmg, name, kx = 0, ky = -3) => techHit(p, e, { dmg: p.dmg(dmg), kx, ky, stun: 40, stop: 4, name, launch: ky < -3 });
  Object.assign(SPIRIT_FN, {
    koenige: { hide: true,
      update(p, lv, m, t) {
        p.inv = Math.max(p.inv, 2); p.vx *= 0.7; p.gravity();
        const f = p.facing;
        if (t === 6) for (const e of enemiesIn(f > 0 ? p.x : p.x - 160, p.y - 40, 160, 40)) allyHit(p, e, 16, 'Schwertwelle', f * 3);
        if (t === 18) for (const e of enemiesIn(p.x - 140, p.y - 60, 280, 60)) allyHit(p, e, 12, 'Klangwelle', Math.sign(e.x - p.x) * 3);
        if (t === 30) { const e = G.enemies.filter(e => !e.dead && !e.dummy).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0]; if (e) { allyHit(p, e, 28, 'Perle', 0, -4.6); FX.burst(e.x, e.y - e.h / 2, ['#ff5a3a', '#ffd36b'], 20, 2.6, 2, 20); } }
        if (t >= 36 && t < 50 && t % 3 === 0) { const x = p.x + f * (20 + (t - 36) * 8); for (const e of enemiesIn(x - 10, p.y - 60, 20, 64)) allyHit(p, e, 6, 'Nadelregen', 0, 2); FX.burst(x, p.y - 4, ['#3ad0a8', '#ffffff'], 4, 1.2, 1, 12, 0); }
        p.hitLanded = false; return t >= 56;
      },
      draw(ctx, p, lv, m, t) { const i = Math.min(3, Math.floor(t / 13)); spiritGlow(ctx, p, '255,214,110'); drawKing(ctx, i, p.x, p.y, p.facing, p.rig, { grounded: true, t, umbrella: i === 3 }, 1.2); },
      pose: t => ['wpDownFwd', 'palm', 'palm', 'cheer'][Math.min(3, Math.floor(t / 13))] },
    nezha: { hide: true,
      update(p, lv, m, t) {
        p.inv = Math.max(p.inv, 2); p.gravity();
        if (t < 8) { p.vx *= 0.6; return false; }
        if (t === 8) m.hit = new Set();
        p.vx = p.facing * 7;
        if (t % 8 === 0) m.hit.clear();
        for (const e of enemiesIn(p.x - 16, p.y - 36, 32, 36)) if (!m.hit.has(e)) { m.hit.add(e); allyHit(p, e, 12, 'Feuerräder', p.facing * 4, -3.4); }
        if (t % 2 === 0) FX.burst(p.x - p.facing * 6, p.y - 2, ['#ff7a2a', '#ffd36b', '#d0202a'], 2, 0.6, 1, 22, -0.03);
        p.hitLanded = false;
        return (t > 12 && p.wall) || t >= 52;
      },
      draw(ctx, p, lv, m, t) { spiritGlow(ctx, p, '255,120,40'); drawHero(ctx, p.x, p.y, p.facing, p.rig, NEZHA_LOOK, { grounded: true, t }); },
      pose: () => 'dash' },
    erlang: { hide: true,
      update(p, lv, m, t) {
        p.inv = Math.max(p.inv, 2); p.vx *= 0.6; p.gravity();
        if (t >= 16 && t < 40) {
          m.a = (m.a === undefined ? -0.5 : m.a + 0.035);
          const dx = Math.cos(m.a) * p.facing, dy = Math.sin(m.a), ox = p.x + p.facing * 4, oy = p.y - 36;
          m.hit = m.hit || new Set();
          for (const e of G.enemies) {
            if (e.dead || e.dummy || m.hit.has(e)) continue;
            const ex = e.x - ox, ey = e.y - e.h / 2 - oy, along = ex * dx + ey * dy, perp = Math.abs(ex * dy - ey * dx);
            if (along > 0 && along < 320 && perp < 12 + e.h / 3) { m.hit.add(e); allyHit(p, e, 30, 'Drittes Auge', p.facing * 3, -3); }
          }
        }
        p.hitLanded = false; return t >= 48;
      },
      draw(ctx, p, lv, m, t) {
        spiritGlow(ctx, p, '200,208,220'); drawHero(ctx, p.x, p.y, p.facing, p.rig, ERLANG_LOOK, { grounded: true, t });
        if (t >= 16 && t < 40) {
          const ox = p.x + p.facing * 4, oy = p.y - 36;
          ctx.save(); ctx.translate(ox, oy); ctx.scale(p.facing, 1); ctx.rotate(m.a || 0);
          ctx.fillStyle = 'rgba(255,211,107,0.45)'; ctx.fillRect(0, -6, 320, 12); ctx.fillStyle = '#fff6d0'; ctx.fillRect(0, -2, 320, 4);
          ctx.restore();
        } else if (t < 16) softGlow(ctx, p.x + p.facing * 4, p.y - 36, 6 + t, '255,211,107', 0.5);
      },
      pose: () => 'guard' },
    zhongkui: { hide: true,
      update(p, lv, m, t) {
        p.inv = Math.max(p.inv, 2); p.vx *= 0.7; p.gravity();
        if (t === 10) { G.shake = Math.max(G.shake, 6); for (const e of enemiesIn(p.facing > 0 ? p.x - 20 : p.x - 70, p.y - 60, 90, 60)) allyHit(p, e, 22, 'Dämonenhieb', p.facing * 4, -3.4); }
        if (t >= 18 && t <= 34 && t % 4 === 2) G.effects.push(new SpiritSkull(p.x, p.y - 50, p, p.facing * (t % 8 ? 1 : -1)));
        p.hitLanded = false; return t >= 46;
      },
      draw(ctx, p, lv, m, t) { spiritGlow(ctx, p, '200,32,42'); drawBig(ctx, p.x, p.y, p.facing, p.rig, KUI_LOOK, { grounded: true, t }, 1.3); },
      pose: t => t < 10 ? 'wpBack' : 'wpSweep' },
  });
}

// ============================================================
//  NPCs
// ============================================================
const OSMANTHUS = [['guanghan', 8, 12], ['guanghan', 58, 8], ['guanghan', 32, 6], ['suedtor', 22, 8], ['erlangwacht', 36, 6]];
Object.assign(ROOM_NPCS, {
  suedtor: (ROOM_NPCS.suedtor || []).concat([
    { id: 'taibai', name: TAIBAI, look: TAIBAI_LOOK, c: 18, r: 12, f: 1, when: () => Quests.done('h1') },
    { id: 'nezha', name: NEZHA, look: NEZHA_LOOK, c: 62, r: 12, f: -1, when: () => Quests.done('h2') }]),
  erlangwacht: (ROOM_NPCS.erlangwacht || []).concat([{ id: 'erlang', name: ERLANG, look: ERLANG_LOOK, c: 50, r: 12, f: -1, when: () => Quests.done('h3') }]),
  kuihalle: (ROOM_NPCS.kuihalle || []).concat([{ id: 'kui', name: KUI, look: KUI_LOOK, c: 38, r: 12, f: -1, when: () => Quests.done('h4') }]),
  guanghan: (ROOM_NPCS.guanghan || []).concat([{ id: 'change', name: CHANGE, look: CHANGE_LOOK, c: 26, r: 12, f: 1 }]),
});
WK_TALK.taibai = () => Story.talk([TAIBAI, Quests.done('h4') ? 'Ah, der Hüter der Pferde! Die Pferde fragen schon nach dir. Na ja, eins. Es beißt.' : 'Der Kaiser empfängt dich noch nicht. Erst wenn alle Wächter dich anerkannt haben. Bürokratie, verstehst du.']);
WK_TALK.nezha = () => Story.talk([NEZHA, ['Revanche? Nein? Feigling. Hihi.', 'Mein Vater trägt eine Pagode mit sich herum. Eine echte. Den ganzen Tag. Erwachsene sind komisch.', 'Ich bin aus einer Lotusblüte gemacht. Deshalb rieche ich so gut.'][(G.frame >> 6) % 3]]);
WK_TALK.erlang = () => Story.talk([ERLANG, ['Xiaotian mag dich. Er hat dich nur ein bisschen gebissen.', 'Mein drittes Auge sieht durch jede Verwandlung. Auch durch deine.', 'Dreiundsiebzig Verwandlungen hatte ich gegen ihn. Eine mehr als er. Das hat gereicht.'][(G.frame >> 6) % 3]]);
WK_TALK.kui = () => Story.talk([KUI, ['Hicks. Noch einen Becher? Nein? Mehr für mich.', 'Man sagt, ich sei hässlich. Die Dämonen sagen das auch. Kurz bevor ich sie fange.', 'Die Unterwelt ist zu. Noch. Irgendwann musst du da runter, das rieche ich.'][(G.frame >> 6) % 3]]);
WK_TALK.change = () => {
  const g = Quests.goal('mo1');
  if (g && g.t === 'talk' && g.npc === 'change') {
    Story.talk([CHANGE, 'Oh. Besuch. Hier oben kommt sonst nur der Wind vorbei.'],
      [CHANGE, "Ich bin Chang'e. Ich habe einmal ein Elixier getrunken, das nur für einen gedacht war, und bin zum Mond geschwebt. Seitdem wohne ich hier."],
      [CHANGE, 'Siehst du den Hasen? Er stampft jede Nacht Kräuter. Aber ein Himmelsgeneral hat ihm den Stößel weggenommen, aus Spaß.'],
      [CHANGE, 'Die Generäle wachen unten am Südtor und in Erlangs Wacht. Einer von ihnen hat ihn. Bringst du ihn zurück?']);
    Quests.talkTo('change'); return;
  }
  if (Quests.talkTo('change')) return;
  if (Quests.done('mo2')) return Story.talk([CHANGE, 'Der Duft hält noch an. Komm wieder, wenn der Mond voll ist. Er ist hier immer voll.']);
  if (Quests.active('mo2')) return Story.talk([CHANGE, 'Die Blüten leuchten ein wenig. Du findest sie hier, am Südtor und in Erlangs Wacht.']);
  Story.talk([CHANGE, 'Sei willkommen im Guanghan-Palast. Es ist sehr still hier oben. Fast zu still.']);
};

// ============================================================
//  Ablauf
// ============================================================
const Himmel = {
  boss: null, ent: 0, cine: 0,
  key(k) { const W = Explore.world(); if (!W.keys.includes(k)) { W.keys.push(k); Save.write(); } },
  openHeaven(out) {
    const W = Explore.world();
    W.open = W.open || [];
    if (!W.open.includes('himmel')) W.open.push('himmel');
    this.key('suedtor'); this.key('feder');
    out.push('DER HIMMEL STEHT OFFEN');
    Save.write();
  },
  goal(t) { for (const id of Object.keys(Quests.data.act)) { const g = Quests.goal(id); if (g && g.t === t) return id; } return null; },
  won(kind) {
    if (!Explore.active) return;
    HM()[kind] = true;
    Items.gain('himmelsjade', 4); Traits.addMon(500);
    Quests.on('boss', { id: kind });
    Quests.on(kind);
    Wukong.load(Explore.roomId);
    Save.write();
  },
  SPAWNS: {
    koenige: { room: 'blumengipfel', c: 32, make: (x, y) => new HimmelsKoenige(x, y) },
    nezha: { room: 'suedtor', c: 62, make: (x, y) => new NezhaBoss(x, y) },
    erlang: { room: 'erlangwacht', c: 50, make: (x, y) => new ErlangBoss(x, y) },
    zhongkui: { room: 'kuihalle', c: 38, make: (x, y) => new ZhongKuiBoss(x, y) },
  },
  load(id) {
    this.boss = null; this.ent = 0; this.cine = 0;
    this.spawn(id);
  },
  spawn(id) {
    for (const [kind, S] of Object.entries(this.SPAWNS)) {
      if (S.room !== id || !this.goal(kind)) continue;
      const b = S.make(S.c * TILE + 8, 12 * TILE); b.facing = -1; b.intro = true;
      if (kind === 'koenige') { b.y = 12 * TILE - 150; b.fly = true; b.hidden = true; }
      G.enemies.push(b); Explore.boss = b; this.boss = b;
    }
  },
  INTROS: {
    koenige: () => Story.talk([TAIBAI, 'Ah, da bist du ja! Wunderbar. Bleib bitte genau da stehen.'],
      [TAIBAI, 'Darf ich vorstellen: die vier Himmelskönige. Süden, Osten, Westen, Norden. Sie bewachen die Himmelstore seit es Himmel gibt.'],
      ['ZENGZHANG', 'Der Affe von damals hat uns blamiert. Du wirst das nicht.'],
      ['DUOWEN', 'Einer nach dem anderen, Brüder. Wir haben Zeit. Wir sind unsterblich.']),
    nezha: () => Story.talk([NEZHA, 'Halt! Wer bist du? Du siehst aus wie der Affe, der mich mal verhauen hat!'],
      [NEZHA, 'Nur dass du nicht er bist. Egal! Ich verhau dich trotzdem. Zur Übung!']),
    erlang: () => Story.talk([ERLANG, 'Nezha hat verloren? Gut. Er braucht das ab und zu.'],
      [ERLANG, 'Ich habe den Großen Weisen gefangen, als ganz der Himmel es nicht konnte. Mein Auge sieht durch jede Maske.'],
      [ERLANG, 'Zeig mir, wer du bist. Xiaotian, bleib. Noch.']),
    zhongkui: () => Story.talk([KUI, 'Hicks. Wer stört? Ah. Ich rieche es. Geister. Viele Geister. In deinem Kürbis.'],
      [KUI, 'Ich bin Zhong Kui. Ich fange Dämonen, seit ich tot bin. Und du riechst wie ein ganzer Sack voll.'],
      [KUI, 'Wollen mal sehen, ob du einer bist!']),
  },
  update(R, near, press) {
    const id = Explore.roomId, P = G.player;
    if (Quests.done('wk22') && !Quests.known('h1') && !Story.talking && (id === 'blumengipfel' || id === 'affenspitze')) Quests.start('h1');
    // Osmanthusblüten
    if (Quests.active('mo2')) for (const [i, [room, c, r]] of OSMANTHUS.entries()) {
      const H = HM(); H.osm = H.osm || [];
      if (room !== id || H.osm.includes(i)) continue;
      if (Math.abs(P.x - (c * TILE + 8)) < 14 && Math.abs(P.y - r * TILE) < 24) { H.osm.push(i); Save.write(); Quests.on('osmanthus'); FX.burst(c * TILE + 8, r * TILE - 8, ['#ffd36b', '#fff6d0'], 14, 1.6, 1, 22, -0.03); }
    }
    // Jadehase
    if (id === 'guanghan' && near(HARE.c * TILE + 8, 12 * TILE, 26) && press()) {
      if (Quests.talkTo('hase')) return;
      Story.talk([null, Quests.done('mo1') ? 'Der Jadehase stampft fröhlich Kräuter in seinem Mörser. Tok, tok, tok.' : 'Der Jadehase schaut dich traurig an. Neben ihm steht ein leerer Mörser.']);
    }
    if (!this.boss && !Explore.boss && !Story.talking) this.spawn(id);    // Quest erst hier begonnen
    const b = this.boss;
    if (!b || !b.intro || Story.talking) return;
    if (Math.abs(P.x - b.x) > 170) return;
    if (!this.ent) {
      this.ent = 1;
      const H = HM(), seen = H['met_' + b.kind];
      if (!seen) { H['met_' + b.kind] = true; Save.write(); this.INTROS[b.kind](); }
      else Story.talk([b.name || b.title, 'Noch einmal!']);
      return;
    }
    if (b.kind === 'koenige' && b.hidden) {                           // die Könige steigen herab
      b.hidden = false; b.intro = false; b.active = true; b.swapT = 44;
      b.k = 0; b.look = KINGS[0].look; b.x = 32 * TILE + 8; b.y = 12 * TILE - 140;
      G.shake = 6;
      return;
    }
    b.intro = false; b.active = true; b.facePlayer(); b.go('roar', 70);
  },
  draw(ctx) {
    const id = Explore.roomId, t = G.frame;
    if (id === 'guanghan') {                                         // Mond, Osmanthusbaum, Jadehase
      softGlow(ctx, 56 * TILE, 40, 60, '220,230,255', 0.25);
      const tx = 16 * TILE, gy = 12 * TILE;
      vbox(ctx, tx - 3, gy - 40, 6, 40, '#6a5a4a', 1);
      for (const [dx, dy, r] of [[-12, -44, 12], [8, -50, 14], [0, -60, 12], [-6, -36, 8], [14, -38, 9]]) { ctx.fillStyle = '#3a6a4a'; ctx.beginPath(); ctx.arc(tx + dx, gy + dy, r, 0, Math.PI * 2); ctx.fill(); }
      for (let i = 0; i < 14; i++) { ctx.fillStyle = (i + (t >> 4)) % 3 ? '#ffd36b' : '#fff6d0'; ctx.fillRect(tx - 18 + (i * 13) % 36, gy - 66 + (i * 7) % 32, 1, 1); }
      drawHare(ctx, HARE.c * TILE + 8, gy, t, Quests.done('mo1'));
    }
    if (Quests.active('mo2')) for (const [i, [room, c, r]] of OSMANTHUS.entries()) {
      if (room !== id || (HM().osm || []).includes(i)) continue;
      const x = c * TILE + 8, y = r * TILE - 8 + Math.sin(t * 0.08 + i) * 2;
      softGlow(ctx, x, y, 10, '255,220,140', 0.35);
      ctx.fillStyle = '#ffd36b'; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); ctx.fillStyle = '#fff6d0'; ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
    const b = this.boss;
    if (id === 'blumengipfel' && b && b.kind === 'koenige' && b.hidden) {   // Taibai wartet vor dem Kampf
      drawHero(ctx, 29 * TILE, 12 * TILE, 1, HERO_POSES.idle, TAIBAI_LOOK, { grounded: true, t });
      softGlow(ctx, 29 * TILE, 12 * TILE - 20, 18, '255,246,208', 0.2);
    }
  },
};
const HARE = { c: 30 };
function drawHare(ctx, x, gy, t, happy) {
  const hop = happy ? Math.max(0, Math.round(Math.sin(t * 0.15) * 4)) : 0, y = gy - hop;
  softGlow(ctx, x, y - 6, 12, '200,216,255', 0.2);
  vbox(ctx, x - 5, y - 8, 10, 8, '#e8f0ff', 3); vbox(ctx, x + 2, y - 12, 6, 6, '#e8f0ff', 2);
  vbox(ctx, x + 3, y - 19, 2, 7, '#e8f0ff', 1); vbox(ctx, x + 6, y - 18, 2, 6, '#e8f0ff', 1);
  ctx.fillStyle = '#ff7a9a'; ctx.fillRect(x + 6, y - 10, 1, 1); ctx.fillStyle = '#5a6a8a'; ctx.fillRect(x + 5, y - 11, 1, 1);
  vbox(ctx, x - 16, gy - 6, 8, 6, '#7a8a9a', 1);                    // Mörser
  if (happy) { const up = (t >> 3) % 2; ctx.fillStyle = '#c8d0dc'; ctx.fillRect(x - 13, gy - 12 + up * 2, 2, 8); }
}
Explore.hooks.push(Himmel);
// Bosse, die schon besiegt sind, wohnen später auch im Kürbis
{
  const cu0 = Kuerbis.catchUp;
  Kuerbis.catchUp = function () { cu0.call(this); const H = HM(); for (const k of ['koenige', 'nezha', 'erlang', 'zhongkui']) if (H[k]) this.capture(k, true); };
}
