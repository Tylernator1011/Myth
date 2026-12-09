'use strict';
// ============================================================
//  Der Blumenfruchtberg (Affenberg) und die Questline
//  "Der Stein vom Blumenfruchtberg"
//
//  Teil 1: Affenberg (7 Gebiete, Affen als Gegner), der seltsame Stein
//          auf der Spitze (nur für das Volk der Affen), der Weg übers
//          Ostmeer zu Meister Subhuti, seine Lektionen und die
//          Purzelbaumwolke.
//  Weitere Teile (Buddha, die fünf Säulen, Gefährten, Bosse, Jingu Bang,
//  Sun Wukong) folgen.
// ============================================================

// ---------- Themen ----------
THEMES.peach = Object.assign({}, THEMES.sakura, { bg: 'sakura', top: '#8ac050', hi: '#ffc0a0', plat: '#8a5a3a', parts: 'petals',
  sky: ['#3a2440', '#5a3050', '#7a3c5a', '#a04a5a', '#c85e5a', '#e07a5a', '#f09a62', '#f8b870', '#fcd488'], sun: [270, 96, 24, '#fff2d0', '#ffd6a0'],
  far: ['#6a3a5a', '#8a4a62', '#f8d8c8'], mid: '#4a2440' });
THEMES.jungle = Object.assign({}, THEMES.forest, { bg: 'forest', body: '#3a3020', body2: '#33291b', top: '#3a9a3a', hi: '#7ad84a', plat: '#7a5a2a', parts: 'leaves',
  sky: ['#0e2218', '#12281c', '#163020', '#1a3824', '#204028', '#26482c', '#2e5232', '#385c38', '#42663e'], sun: [310, 50, 14, '#f8ffe0', '#d8f0b0'],
  far: ['#1a3a24', '#22462c'], mid: '#0e1e14' });
DECO_POOLS.peach = [['peach'], ['lantern']];
DECO_POOLS.jungle = [['lantern'], ['peach']];

// ---------- Gebiete ----------
// Blumenfruchtberg: Fuß -> Pfirsichhang -> Affenwald -> Felsstiege -> Nebelgrat -> Spitze, dazu die Wasservorhang-Höhle
// Subhuti: Wasservorhang -> Ostmeerküste -> Geistberg -> Schrägmondhöhle (Hinterhof, Wolkenfels)
const AFFEN_PLANS = {
  affenfuss: { name: 'Blumenfruchtberg', realm: 'mensch', theme: 'peach', pool: 'affen', map: [21, 0, 4, 1], seed: 41,
    exits: [{ s: 'L', a: 9, b: 11, to: 'sturmklippen' }, { s: 'R', a: 9, b: 11, to: 'wasservorhang' }, { s: 'U', a: 40, b: 43, to: 'pfirsichhang' }] },
  pfirsichhang: { name: 'Pfirsichhang', realm: 'mensch', theme: 'peach', pool: 'affen', map: [21, -2, 4, 2], seed: 42,
    exits: [{ s: 'D', a: 40, b: 43, to: 'affenfuss' }, { s: 'R', a: 9, b: 11, to: 'affenwald' }] },
  affenwald: { name: 'Affenwald', realm: 'mensch', theme: 'jungle', pool: 'affen', map: [25, -3, 4, 2], seed: 43,
    exits: [{ s: 'L', a: 23, b: 25, to: 'pfirsichhang' }, { s: 'U', a: 66, b: 69, to: 'felsstiege' }, { s: 'D', a: 44, b: 47, to: 'dschungelhoehle', need: 'jinguhoehle' }] },
  felsstiege: { name: 'Felsstiege', realm: 'mensch', theme: 'mountain', pool: 'affen', map: [27, -6, 2, 3], seed: 44, shrine: true,
    exits: [{ s: 'D', a: 18, b: 21, to: 'affenwald' }, { s: 'L', a: 9, b: 11, to: 'nebelgrat' }] },
  nebelgrat: { name: 'Nebelgrat', realm: 'mensch', theme: 'mist', pool: 'affen', map: [23, -6, 4, 1], seed: 45,
    exits: [{ s: 'R', a: 9, b: 11, to: 'felsstiege' }, { s: 'U', a: 30, b: 33, to: 'affenspitze' }] },
  ostmeer: { name: 'Ostmeerküste', realm: 'mensch', theme: 'coast', pool: 'geist', map: [28, 0, 4, 1], seed: 46,
    exits: [{ s: 'L', a: 9, b: 11, to: 'wasservorhang' }, { s: 'R', a: 9, b: 11, to: 'geistberg' }, { s: 'D', a: 44, b: 47, to: 'meeresgrund', need: 'drachenruf' }] },
  geistberg: { name: 'Geist-Terrasse', realm: 'mensch', theme: 'mist', pool: 'geist', map: [32, -1, 3, 2], seed: 47,
    exits: [{ s: 'L', a: 23, b: 25, to: 'ostmeer' }, { s: 'R', a: 9, b: 11, to: 'mondhoehle' }] },
};
for (const id in AFFEN_PLANS) ROOMS[id] = genArea(AFFEN_PLANS[id]);

Object.assign(ROOMS, {
  // Spitze: in der Mitte liegt der seltsame Stein
  affenspitze: { name: 'Affenspitze', realm: 'mensch', theme: 'peach', cols: 48, rows: 14, map: [24, -7, 2, 1],
    solid: [[0, 12, 6, 2], [10, 12, 38, 2], [38, 10, 10, 2], [42, 8, 6, 2], [0, 9, 3, 3]],
    plat: [[5, 9, 6], [14, 8, 6], [29, 6, 5]],
    ene: [['affe', 16, 12], ['affe', 34, 12], ['affenkrieger', 44, 8]],
    exits: [{ s: 'D', a: 6, b: 9, to: 'nebelgrat' }],
    deco: [['peach', 12, 12], ['peach', 33, 12]] },
  // Höhle hinter dem Wasserfall: Schrein und die Quelle der Affen
  wasservorhang: { name: 'Wasservorhang-Höhle', realm: 'mensch', theme: 'cave', cols: 72, rows: 14, map: [25, 0, 3, 1],
    solid: [[0, 12, 72, 2], [0, 0, 72, 2], [20, 2, 3, 2], [46, 2, 4, 3], [60, 9, 12, 3]],
    plat: [[12, 8, 6], [26, 6, 8], [52, 6, 6]],
    shrine: [34, 12],
    ene: [['affe', 18, 12], ['affe', 50, 12], ['affenkrieger', 64, 9]],
    chests: [[29, 6, { hp: 15, n: 'Pfirsich vom Blumenfruchtberg' }]],
    exits: [{ s: 'L', a: 9, b: 11, to: 'affenfuss' }, { s: 'R', a: 6, b: 8, to: 'ostmeer' }],
    deco: [['lantern', 40, 12]] },
  // Schrägmondhöhle: Meister Subhuti und seine Schüler. Oben, unerreichbar ohne Wolke: der Wolkenfels
  mondhoehle: { name: 'Schrägmondhöhle', realm: 'mensch', theme: 'mist', cols: 72, rows: 28, map: [35, -2, 3, 2],
    solid: [[0, 26, 72, 2], [0, 22, 3, 1], [69, 22, 3, 1]],
    plat: [[6, 21, 6], [58, 21, 6], [26, 20, 20]],
    shrine: [10, 26],
    exits: [{ s: 'L', a: 23, b: 25, to: 'geistberg' }, { s: 'R', a: 23, b: 25, to: 'hinterhof', need: 'hintertuer' }, { s: 'U', a: 34, b: 37, to: 'wolkenfels' }],
    deco: [['torii', 18, 26, 52, '#c8372d'], ['lamp', 27, 26], ['lamp', 45, 26], ['torii', 54, 26, 52, '#c8372d']] },
  hinterhof: { name: 'Hinterhof', realm: 'mensch', theme: 'stars', cols: 48, rows: 14, map: [38, -1, 2, 1],
    solid: [[0, 12, 48, 2], [44, 4, 4, 8]],
    plat: [[18, 8, 6]],
    exits: [{ s: 'L', a: 9, b: 11, to: 'mondhoehle' }],
    deco: [['lamp', 10, 12], ['lamp', 38, 12]] },
  wolkenfels: { name: 'Wolkenfels', realm: 'mensch', theme: 'heaven', cols: 72, rows: 14, map: [35, -3, 3, 1],
    solid: [[0, 11, 10, 3], [56, 10, 16, 4]],
    plat: [[32, 9, 8], [14, 9, 5], [22, 7, 5], [44, 8, 6], [50, 5, 4], [6, 6, 4]],
    haz: [[10, 13, 22, 1], [40, 13, 16, 1]],
    chests: [[64, 10, { hp: 20, n: 'Wolkenpfirsich' }]],
    exits: [{ s: 'D', a: 34, b: 37, to: 'mondhoehle' }],
    deco: [['peach', 4, 11]] },
});
KEYS.hintertuer = { name: 'Einladung des Meisters', sub: 'DIE HINTERTÜR STEHT OFFEN', col: '#c9b4ff' };

// ---------- Gegner: Affen ----------
const MONKEY_LOOK = () => ({ name: '', race: 'affe', skin: RACE_SKINS.affe[Math.random() < 0.6 ? 0 : 1], hair: '#3a2a1a', outfit: '#6a4a2a', accent: '#c8372d', weapon: 'faust', armor: 'gewand' });

// Affe: flink, springt dich an, wirft Steine
class Affe extends Enemy {
  constructor(x, y) {
    super(x, y);
    Object.assign(this, { kind: 'affe', w: 10, h: 34, hp: 26, maxHp: 26, cd: 40 + Math.random() * 50, hopT: 20 + Math.random() * 30,
      rig: clonePose(HERO_POSES.idle), look: MONKEY_LOOK(), colors: ['#b8862e', '#d87a6a', '#6a4a2a'] });
  }
  ai() {
    const P = this.player;
    if (this.cd > 0) this.cd--;
    if (P.state === 'dead') { this.vx *= 0.8; this.mode = 'walk'; return; }
    switch (this.mode) {
      case 'walk': {
        const d = this.facePlayer(), dy = Math.abs(P.y - this.y);
        if (!this.onGround) break;
        this.vx += (this.facing * (d > 40 ? 1.5 : -0.4) - this.vx) * 0.15;
        if (this.cd <= 0 && d < 70 && dy < 50) { this.mode = 'crouch'; this.mt = 14; }
        else if (this.cd <= 0 && d > 90 && d < 220 && Math.random() < 0.02) { this.mode = 'wind'; this.mt = 20; }
        else if (--this.hopT <= 0) { this.vy = -3.6 - Math.random() * 1.5; this.hopT = 30 + Math.random() * 40; this.onGround = false; }
        break;
      }
      case 'crouch':
        this.vx *= 0.6;
        if (--this.mt <= 0) { this.mode = 'leap'; this.vy = -4.4; this.vx = this.facing * 3.4; this.hitDone = false; this.onGround = false; }
        break;
      case 'leap':
        this.attackBox(-4, -30, 16, 28, 7, 2.6, -2.4);
        if (this.onGround) { this.mode = 'walk'; this.cd = 70 + Math.random() * 30; this.vx *= 0.3; }
        break;
      case 'wind':
        this.vx *= 0.7;
        if (--this.mt <= 0) {
          const dx = P.x - this.x, dy = (P.y - 18) - (this.y - 26), l = Math.hypot(dx, dy) || 1;
          G.effects.push(new EnemyShot(this.x + this.facing * 6, this.y - 26, dx / l * 2.8, dy / l * 2.8, 6, '#b8a890'));
          this.mode = 'rec'; this.mt = 16;
        }
        break;
      case 'rec': this.vx *= 0.8; if (--this.mt <= 0) { this.mode = 'walk'; this.cd = 90 + Math.random() * 40; } break;
    }
  }
  targetPose() {
    const name = this.hitstun > 0 || this.held ? 'hurt' : this.mode === 'crouch' ? 'land' : this.mode === 'leap' ? 'airkick'
      : this.mode === 'wind' ? 'windup' : this.mode === 'rec' ? 'jab'
      : !this.onGround ? (this.vy < 0 ? 'jump' : 'fall') : Math.abs(this.vx) > 0.3 ? 'run' : 'idle';
    return heroPose(name, this.t);
  }
  drawBody(ctx, x, white) {
    drawHero(ctx, x, this.y, this.facing, this.rig, this.look, { tint: white, grounded: this.onGround, vx: this.vx, vy: this.vy, t: this.t });
    if (!white && (this.mode === 'crouch' || this.mode === 'wind') && (this.t >> 2) % 2) pixelText(ctx, '!', x, this.y - this.h - 14, '#ff5a5a', 'center');
  }
}

// Affenkrieger: Bō-Stab und Rüstung, stößt zu und springt mit einem Schlag in den Boden
class Affenkrieger extends Tianbing {
  constructor(x, y) {
    super(x, y);
    Object.assign(this, { kind: 'affenkrieger', hp: 64, maxHp: 64, h: 38,
      look: { name: '', race: 'affe', skin: RACE_SKINS.affe[0], hair: '#3a2a1a', outfit: '#8a2a24', accent: '#e8b43a', weapon: 'bo', armor: 'lamellen' },
      colors: ['#e8b43a', '#8a2a24', '#b8862e'] });
  }
  ai() {
    const P = this.player;
    if (this.mode === 'hop') {
      if (this.onGround) {
        this.mode = 'rec'; this.mt = 30; this.hitDone = false;
        G.shake = Math.max(G.shake, 4); FX.dust(this.x, this.y, 10);
        if (Math.abs(P.x - this.x) < 46 && Math.abs(P.y - this.y) < 20 && P.onGround) P.hurt(11, Math.sign(P.x - this.x) * 3, -3, this);
      }
      return;
    }
    if (this.mode === 'walk' && this.cd <= 0 && P.state !== 'dead') {
      const d = Math.abs(P.x - this.x);
      if (d > 60 && d < 150 && this.onGround && Math.random() < 0.03) {
        this.facePlayer(); this.mode = 'hop'; this.vy = -5.6; this.vx = this.facing * Math.min(3.4, d / 26); this.onGround = false; this.cd = 80; return;
      }
    }
    super.ai();
  }
  targetPose() { return this.mode === 'hop' ? heroPose(this.vy < 0 ? 'wpAirUp' : 'wpAirDown', this.t) : super.targetPose(); }
}
ENEMY_MAKERS.affe = (x, y) => new Affe(x, y);
ENEMY_MAKERS.affenkrieger = (x, y) => new Affenkrieger(x, y);

// Ein echter Affe (Volk Affe, nicht nur gebadet) gehört dazu: Die Affen lassen ihn in Ruhe,
// bis er selbst zuschlägt. Dann wird die ganze Bande in der Nähe wütend.
const APE_KINDS = ['affe', 'affenkrieger'];
for (const C of [Affe, Affenkrieger]) {
  const ai0 = C.prototype.ai;
  C.prototype.ai = function () {
    if (!this.angry && Wukong.isApe()) return apePeace(this);
    return ai0.call(this);
  };
}
function apePeace(e) {
  const P = e.player;
  e.mode = 'walk'; e.hitDone = true;
  if (e.wanderT === undefined || --e.wanderT <= 0) { e.wdir = Math.random() < 0.35 ? 0 : Math.random() < 0.5 ? -1 : 1; e.wanderT = 60 + Math.random() * 120; }
  const d = Math.abs(P.x - e.x);
  if (d < 40) { e.facing = P.x < e.x ? -1 : 1; e.vx *= 0.8; }                       // neugierig: schaut dich an
  else { e.vx += ((e.wdir || 0) * 0.6 - e.vx) * 0.1; if (e.wdir) e.facing = e.wdir; }
  if (e.onGround && Math.random() < 0.006) { e.vy = -3.4 - Math.random() * 1.4; e.onGround = false; }
}
{
  const hit0 = hitEnemy;
  hitEnemy = function (e, h, noProc) {
    if (APE_KINDS.includes(e.kind) && !e.angry) {
      for (const o of G.enemies) if (APE_KINDS.includes(o.kind) && !o.angry && Math.abs(o.x - e.x) < 160 && Math.abs(o.y - e.y) < 90) {
        o.angry = true; o.cd = Math.min(o.cd || 0, 30);
        FX.num(o.x, o.y - o.h - 10, '!', '#ff3b3b');
      }
    }
    return hit0(e, h, noProc);
  };
}

// ---------- Meister Subhuti ----------
const SUBHUTI = 'Meister Subhuti';
const SUBHUTI_LOOK = { skin: '#e8c8a0', hair: '#f0ece4', outfit: '#d8c8a0', accent: '#3a6a8a', race: 'mensch', weapon: 'faust', armor: 'gewand' };
const STUDENT_LOOK = { skin: '#d9a477', hair: '#1d1a2b', outfit: '#8a7a5a', accent: '#3a6a8a', race: 'mensch', weapon: 'faust', armor: 'gewand' };
NPC_NAMES.subhuti = SUBHUTI;
// Wer steht wo (Spalte, Zeile); when: nur, solange das stimmt
const ROOM_NPCS = {
  mondhoehle: [{ id: 'subhuti', name: SUBHUTI, look: SUBHUTI_LOOK, c: 36, r: 26, f: -1, when: () => !Wukong.subhutiAway() },
    { id: 'schueler', name: 'Schüler', look: STUDENT_LOOK, c: 30, r: 26, f: 1 },
    { id: 'schueler', name: 'Schüler', look: Object.assign({}, STUDENT_LOOK, { skin: '#f2c9a0', outfit: '#6a7a8a' }), c: 42, r: 26, f: -1 }],
  hinterhof: [{ id: 'subhuti', name: SUBHUTI, look: SUBHUTI_LOOK, c: 30, r: 12, f: -1, when: () => Quests.known('wk3') }],
  wolkenfels: [{ id: 'subhuti', name: SUBHUTI, look: SUBHUTI_LOOK, c: 62, r: 10, f: -1, when: () => Quests.active('wk5') }],
};
const STONE = { room: 'affenspitze', c: 24, r: 12 };
const SPRING = { room: 'wasservorhang', c: 52, r: 12 };

// ---------- Questline ----------
QUEST_LINES.wukong = { name: 'Der Stein vom Blumenfruchtberg', col: '#e8b43a' };
const WK_QUESTS = {
  wk1: { line: 'wukong', part: 1, from: 'event', name: 'Der seltsame Stein',
    desc: 'Auf der Spitze des Blumenfruchtbergs liegt ein Stein, der warm ist und leise pulsiert. Die Affen erzählen von einem alten Meister jenseits des Ostmeers.',
    goals: [{ t: 'visit', room: 'mondhoehle' }, { t: 'talk', npc: 'subhuti' }],
    reward: { xp: 500 },
    intro: [[null, 'Der Stein ist warm... Er pulsiert, als ob etwas darin schläft.'],
      [null, 'Die Affen flüstern von einem alten Meister hinter dem Ostmeer. Er soll alles wissen. Vielleicht weiß er auch, was das hier ist.']],
    outro: [[SUBHUTI, 'Ein Affe, der übers Meer kommt, um nach einem Stein zu fragen. Hm.'],
      [SUBHUTI, 'Ich weiß, welchen Stein du meinst. Aber Wissen wird hier nicht verschenkt. Wenn du Antworten willst, wirst du mein Schüler.']] },
  wk2: { line: 'wukong', part: 2, from: 'npc', name: 'Holz und Wasser',
    desc: 'Jeder Schüler fängt mit Arbeit an. Schöpfe Wasser am Wasservorhang auf dem Blumenfruchtberg und räume den Weg am Berg der Geist-Terrasse frei.',
    goals: [{ t: 'rest', room: 'wasservorhang', text: 'Schöpfe Wasser am Schrein der Wasservorhang-Höhle' },
      { t: 'kill', room: 'geistberg', n: 8 }, { t: 'talk', npc: 'subhuti' }],
    reward: { xp: 600 },
    intro: [[SUBHUTI, 'Erste Lektion: Wasser holen. Am Wasservorhang auf deinem Berg ist das reinste Wasser der Welt.'],
      [SUBHUTI, 'Und auf dem Rückweg räumst du den Pfad am Geistberg frei. Meine Schüler trauen sich kaum noch hinaus.']],
    outro: [[SUBHUTI, 'Das Wasser ist kalt und klar. Und der Pfad ist frei. Du klagst nicht, das gefällt mir.']] },
  wk3: { line: 'wukong', part: 3, from: 'npc', name: 'Drei Schläge',
    desc: 'Subhuti hat dir vor allen Schülern dreimal auf den Kopf geklopft und ist durch die Hintertür gegangen. Ein Rätsel? Warte bis zur dritten Nachtwache und geh dann durch die Hintertür.',
    goals: [{ t: 'rest', room: 'mondhoehle', text: 'Warte bis zur dritten Nachtwache (raste am Schrein der Schrägmondhöhle)' },
      { t: 'visit', room: 'hinterhof', text: 'Geh durch die Hintertür' }, { t: 'talk', npc: 'subhuti' }],
    reward: { xp: 700, pts: 1 },
    intro: [[SUBHUTI, 'Du willst lernen, wie man unsterblich wird? Nein? Wie man den Regen ruft? Auch nicht? Was soll ich dann mit dir!'],
      [null, 'Er klopft dir dreimal mit seinem Stab auf den Kopf, verschränkt die Hände hinter dem Rücken und geht durch die Hintertür hinaus.'],
      ['Schüler', 'Jetzt hast du ihn verärgert! Er lehrt dich gar nichts mehr!'],
      [null, 'Drei Schläge... die dritte Nachtwache. Und er ging durch die Hintertür.']],
    outro: [[SUBHUTI, 'Du hast das Rätsel verstanden. Die anderen hören nur die Schläge, du hörst, was sie bedeuten.'],
      [SUBHUTI, 'Jetzt lehre ich dich wirklich. Zuerst: wie man kämpft, wenn der Boden aufhört.']] },
  wk4: { line: 'wukong', part: 4, from: 'npc', name: 'Der Purzelbaum',
    desc: 'Subhuti will sehen, wie du dich in der Luft schlägst: Triff Gegner in der Luft und zeig ihm eine lange Trefferkette.',
    goals: [{ t: 'airhit', n: 40, text: 'Treffer in der Luft' }, { t: 'combo', n: 20 }, { t: 'talk', npc: 'subhuti' }],
    reward: { xp: 800, label: 'die Purzelbaumwolke', fn: out => { Wukong.learnCloud(); out.push('PURZELBAUMWOLKE'); } },
    intro: [[SUBHUTI, 'Ein Affe gehört in die Luft. Zeig mir, dass du dort kämpfen kannst: Treffer in der Luft und eine Kette von zwanzig Schlägen.']],
    outro: [[SUBHUTI, 'Nicht schlecht. Gar nicht schlecht.'],
      [SUBHUTI, 'Dann bekommst du jetzt die eigentliche Kunst: die Purzelbaumwolke. Ein Purzelbaum, und sie trägt dich hunderttausend Meilen weit.'],
      [SUBHUTI, 'Spring, spring noch einmal, und wenn du keinen Sprung mehr hast, spring trotzdem. Die Wolke kommt.']] },
  wk5: { line: 'wukong', part: 5, from: 'npc', name: 'Hunderttausend Meilen',
    desc: 'Hoch über der Schrägmondhöhle liegt der Wolkenfels. Kein Sprung reicht so weit, nur die Purzelbaumwolke. Flieg hinauf.',
    goals: [{ t: 'cloud', text: 'Ruf die Purzelbaumwolke (in der Luft ohne Luftsprung: Springen)' },
      { t: 'visit', room: 'wolkenfels', text: 'Flieg hinauf zum Wolkenfels' }, { t: 'talk', npc: 'subhuti' }],
    reward: { xp: 1200, pts: 2 },
    intro: [[SUBHUTI, 'Oben über dem Hof liegt der Wolkenfels. Wir treffen uns dort. Ich bin vor dir da, wetten?']],
    outro: [[SUBHUTI, 'Ha! Ich war doch vor dir da.'],
      [SUBHUTI, 'Nun zu deinem Stein. Ich weiß, was er ist. Aber es ist nicht an mir, es dir zu sagen.'],
      [SUBHUTI, 'Flieg nach Westen, bis die Welt aufhört. Dort stehen fünf Säulen. Wer bis dorthin kommt, dem hört Buddha zu.'],
      [SUBHUTI, 'Und eins noch: Erzähl niemandem, wer dir das beigebracht hat.']] },
};
for (const id in WK_QUESTS) {
  const Q = WK_QUESTS[id]; Q.id = id;
  if (!Q.reward.mon) Q.reward.mon = Math.max(30, Math.round(Q.reward.xp / 3 / 5) * 5);
  QUESTS[id] = Q;
}
for (const id in WK_QUESTS) {
  const Q = WK_QUESTS[id];
  Q.total = Object.values(QUESTS).filter(o => o.line === 'wukong').length;
  const nx = Object.values(QUESTS).find(o => o.line === 'wukong' && o.part === Q.part + 1);
  if (nx) Q.next = nx.id;
}

// ---------- Titel ----------
for (const [id, name, tier, how, ok] of [
  ['steinkind', 'Kind des Steins', 's', 'Den seltsamen Stein auf dem Blumenfruchtberg gefunden.', () => Quests.known('wk1')],
  ['affenkoenig', 'König der Affen', 's', '60 Affen besiegt.', () => titleStat('affe') + titleStat('affenkrieger') >= 60],
  ['subhutischueler', 'Schüler des Subhuti', 'e', 'Alle Lektionen bei Subhuti gelernt.', () => Quests.done('wk5')],
  ['wolkenreiter', 'Wolkenreiter', 'e', 'Die Purzelbaumwolke gelernt.', () => Wukong.hasCloud()],
]) TITLES.push({ id, name, tier, how, ok, col: TITLE_TIERS[tier].col });

// ---------- Ablauf ----------
const WK_TALK = {};         // weitere Gesprächspartner (westen.js)
const Wukong = {
  npcs: [], lastAir: -1,
  data() { const S = Save.data; if (!S) return {}; if (!S.wk) S.wk = {}; return S.wk; },
  hasCloud() { return !!(Save.data && Save.data.wk && Save.data.wk.cloud); },
  learnCloud() { this.data().cloud = true; Save.write(); },
  cloudMax() { return this.hasCloud() ? 60 * 7 : 0; },      // 7 Sekunden Flug, am Boden wieder voll
  cloudSpeed() { return 3.6; },
  subhutiAway() { return Quests.active('wk5') && Quests.data.act.wk5.g >= 1; },   // wartet schon oben auf dem Wolkenfels
  // Nur das Volk zählt: Wer in der Quelle gebadet hat, sieht nur aus wie ein Affe
  isApe() { return !!G.player && G.player.look.race === 'affe' && !this.data().oldRace; },
  lookApe() { return !!G.player && G.player.look.race === 'affe'; },

  load(id) {
    this.npcs = [];
    for (const N of ROOM_NPCS[id] || []) {
      if (N.when && !N.when()) continue;
      const v = Story.npc(N.c * TILE + 8, 'idle', { look: N.look, name: N.name, facing: N.f });
      v.y = N.r * TILE; v.npcId = N.id;
      this.npcs.push(v);
    }
  },
  update(R, near, press) {
    const id = Explore.roomId, P = G.player, D = this.data();
    // Gespräche
    for (const v of this.npcs) if (Math.abs(P.x - v.x) < 30 && Math.abs(P.y - v.y) < 26 && press()) { v.facing = P.x < v.x ? -1 : 1; this.talk(v.npcId); }
    // Der Stein: keine Anzeige, und nur Affen spüren etwas
    if (id === STONE.room && near(STONE.c * TILE + 8, STONE.r * TILE, 24)) {
      if (this.isApe() && press()) this.touchStone();
      else if (D.oldRace && !(typeof Weiser !== 'undefined' && Weiser.stoneGoal()) && press()) Story.talk([null, 'Der Stein bleibt kalt. Nasses Fell allein macht noch keinen Affen vom Blumenfruchtberg.']);
    }
    // Quelle im Wasservorhang: Affe werden und zurück
    if (id === SPRING.room && near(SPRING.c * TILE + 8, SPRING.r * TILE, 22) && press()) this.bathe();
    // Hintertür: offen, sobald die dritte Nachtwache vorbei ist
    const W = Explore.world();
    if (!W.keys.includes('hintertuer') && (Quests.done('wk3') || (Quests.active('wk3') && Quests.data.act.wk3.g >= 1))) {
      W.keys.push('hintertuer'); Save.write();
      if (Quests.active('wk3')) G.msg = { text: 'DIE DRITTE NACHTWACHE', sub: 'DIE HINTERTÜR STEHT OFFEN', t: 180 };
    }
    // Luft-Treffer für Subhutis Lektion
    const air = Skills.data && Skills.data.stats ? Skills.data.stats.airHits || 0 : 0;
    if (this.lastAir >= 0 && air > this.lastAir) for (let i = this.lastAir; i < air; i++) Quests.on('airhit');
    this.lastAir = air;
    if (P.cloud && !D.flown) { D.flown = true; Save.write(); }
    if (P.cloud) Quests.on('cloud');
  },
  talk(npc) {
    if (WK_TALK[npc]) return WK_TALK[npc]();
    if (npc === 'schueler') {
      const lines = ['Der Meister ist streng, aber gerecht. Meistens.', 'Ich bin seit zwölf Jahren hier und kann immer noch nicht fliegen.',
        'Hast du gesehen, wie der Meister über die Wolken läuft?', 'Sag ihm bloß nicht, dass ich geschlafen habe.'];
      Story.talk(['Schüler', lines[(G.frame >> 6) % lines.length]]);
      return;
    }
    if (npc !== 'subhuti') return;
    if (Quests.talkTo('subhuti')) return;
    const cur = Object.keys(Quests.data.act).find(q => QUESTS[q] && QUESTS[q].line === 'wukong');
    if (cur) { Story.talk([SUBHUTI, QUESTS[cur].desc]); return; }
    if (Quests.done('wk5')) { Story.talk([SUBHUTI, 'Was stehst du noch hier herum? Flieg nach Westen, bis die Welt aufhört. Die fünf Säulen warten.']); return; }
    if (this.lookApe() && !this.isApe()) { Story.talk([SUBHUTI, 'Du riechst nach Quellwasser, nicht nach Stein. Ein nasses Fell macht noch keinen Affen. Geh mir aus dem Licht.']); return; }
    if (!this.isApe()) { Story.talk([SUBHUTI, 'Ich nehme keine Schüler mehr. Und schon gar keine, die nur aus Neugier kommen.']); return; }
    Story.talk([SUBHUTI, 'Ein Affe. Du riechst nach Pfirsichen und Meer. Wenn du etwas von mir willst, dann sag es.'],
      [SUBHUTI, 'Nichts? Dann geh zurück auf deinen Berg und komm wieder, wenn du eine Frage hast.']);
  },
  touchStone() {
    if (!Quests.known('wk1')) { Quests.start('wk1'); G.shake = Math.max(G.shake, 4); FX.burst(STONE.c * TILE + 8, STONE.r * TILE - 14, ['#3a3442', '#e8b43a'], 16, 1.4, 2, 30, -0.02); return; }
    const lines = Quests.done('wk5')
      ? 'Der Stein pulsiert stärker als früher. Als ob er weiß, dass du gelernt hast.'
      : 'Der Stein ist warm und pulsiert leise. Noch weißt du nicht, was er ist.';
    Story.talk([G.player.look.name, lines]);
  },
  bathe() {
    const P = G.player, D = this.data();
    if (P.look.race === 'affe' && !D.oldRace) { Story.talk([null, 'Das Wasser ist eiskalt. Ein echter Affe vom Blumenfruchtberg wird davon nur wacher.']); return; }
    if (P.look.race === 'affe') {
      P.look.race = D.oldRace; P.look.skin = D.oldSkin || P.look.skin; delete D.oldRace; delete D.oldSkin;
      G.msg = { text: 'WIEDER DU SELBST', sub: 'DAS WASSER SPÜLT DAS FELL FORT', t: 180 };
    } else {
      D.oldRace = P.look.race; D.oldSkin = P.look.skin;
      P.look.race = 'affe'; P.look.skin = RACE_SKINS.affe[0];
      G.msg = { text: 'DU SIEHST AUS WIE EIN AFFE', sub: 'NUR ÄUSSERLICH · NOCHMAL BADEN MACHT ES RÜCKGÄNGIG', t: 220 };
    }
    const hp = P.hp; P.refreshStats(); P.hp = Math.min(hp, P.maxHp);
    if (Save.data) Save.data.look = P.look;
    Save.write();
    FX.burst(P.x, P.y - 20, ['#bfe6ff', '#ffffff', '#7fd1ff'], 30, 2.4, 2, 30, -0.02);
  },

  // ---------- Zeichnen ----------
  draw(ctx, R) {
    const id = Explore.roomId, t = G.frame, P = G.player;
    if (id === STONE.room) drawOddStone(ctx, STONE.c * TILE + 8, STONE.r * TILE, t);
    if (id === 'wasservorhang') {
      drawWaterCurtain(ctx, 0, 32, 34, 160, t);
      const x = SPRING.c * TILE + 8, y = SPRING.r * TILE;
      drawSpring(ctx, x, y, t);
      if (Math.abs(P.x - x) < 22 && Math.abs(P.y - y) < 26 && !Story.talking) pixelText(ctx, Story.fmt('{interact} BADEN'), x, y - 30 - ((t >> 4) % 2), '#9fd8ff', 'center');
    }
    for (const v of this.npcs) {
      if (Math.abs(P.x - v.x) < 30 && Math.abs(P.y - v.y) < 26 && !Story.talking) pixelText(ctx, Story.fmt('{interact} REDEN'), v.x, v.y - 56, '#f3e9dc', 'center');
      else if (v.npcId === 'subhuti' && this.subhutiMark()) pixelText(ctx, this.subhutiMark(), v.x, v.y - 62 - ((t >> 4) % 2) * 2, '#e8b43a', 'center', 16);
    }
  },
  subhutiMark() {
    return Object.keys(Quests.data.act).some(q => { const g = Quests.goal(q); return g && g.t === 'talk' && g.npc === 'subhuti'; }) ? '?' : '';
  },
  hud(ctx) {
    const P = G.player;
    if (!P.cloud) return;
    const w = 30, x = Math.round(P.x - G.cam.x - w / 2), y = Math.round(P.y - G.cam.y + 10), f = P.cloudFuel / this.cloudMax();
    ctx.fillStyle = '#1a0f24'; ctx.fillRect(x - 1, y - 1, w + 2, 4);
    ctx.fillStyle = f < 0.25 && (G.frame >> 3) % 2 ? '#ff9a6a' : '#fff6dc'; ctx.fillRect(x, y, Math.round(w * f), 2);
  },
  drawCloud(ctx, P) {
    const t = G.frame, x = P.x, y = P.y + 3;
    const puffs = [[-10, 0, 8], [-3, -2, 9], [5, -1, 8], [11, 1, 6], [-14, 2, 5]];
    vbox(ctx, x - 13, y + 1, 26, 4, '#d8962a', 1);                                       // goldene Unterseite
    for (const [dx, dy, s] of puffs) vbox(ctx, x + dx - s / 2 + Math.sin(t * 0.1 + dx) * 0.8, y + dy - s / 2, s, s * 0.7, '#ffd86a', 2);
    vbox(ctx, x - 6, y - 3, 8, 2, '#fff6dc', 0);
    if (t % 3 === 0) FX.burst(x - P.facing * 14, y + 2, ['#ffd86a', '#fff0c8'], 1, 0.4, 2, 18, 0);
  },
};
Explore.hooks.push(Wukong);

// Der seltsame Stein: schief, eiförmig, in der Mitte dunkler. Kein Leuchten, kein Hinweis.
function drawOddStone(ctx, x, gy, t) {
  vbox(ctx, x - 12, gy - 6, 24, 6, '#4a4250', 2);
  vbox(ctx, x - 10, gy - 18, 19, 13, '#5a5262', 2);
  vbox(ctx, x - 7, gy - 27, 15, 10, '#5a5262', 2);
  vbox(ctx, x - 3, gy - 32, 10, 6, '#625a6a', 2);              // nach rechts geneigte Spitze
  vbox(ctx, x - 5, gy - 22, 9, 12, '#3a3442', 1);              // dunkler Kern
  vbox(ctx, x - 3, gy - 19, 4, 6, '#2e2936', 0);
  ctx.fillStyle = '#6e6678'; ctx.fillRect(Math.round(x - 9), Math.round(gy - 17), 2, 1); ctx.fillRect(Math.round(x + 4), Math.round(gy - 29), 2, 1);
  ctx.fillStyle = '#2a2430'; ctx.fillRect(Math.round(x + 3), Math.round(gy - 14), 1, 5); ctx.fillRect(Math.round(x + 4), Math.round(gy - 10), 1, 3);   // Riss
}
// Wasserfall vor dem Höhleneingang
function drawWaterCurtain(ctx, x0, y0, w, h, t) {
  ctx.globalAlpha = 0.55;
  for (let x = 0; x < w; x += 3) {
    const off = (t * 3 + x * 7) % 12;
    for (let y = -12 + off; y < h; y += 12) { ctx.fillStyle = (x / 3) % 2 ? '#9fd8ff' : '#e8f4ff'; ctx.fillRect(x0 + x, y0 + y, 2, 7); }
  }
  ctx.globalAlpha = 1;
  if (t % 4 === 0) FX.burst(x0 + Math.random() * w, y0 + h, ['#e8f4ff', '#9fd8ff'], 1, 0.8, 1, 14, 0.05);
}
// Quelle in der Höhle
function drawSpring(ctx, x, gy, t) {
  vbox(ctx, x - 14, gy - 4, 28, 4, '#4a4054', 2);
  ctx.fillStyle = '#3a7ab8'; ctx.fillRect(Math.round(x - 12), Math.round(gy - 4), 24, 2);
  ctx.fillStyle = '#9fd8ff'; ctx.fillRect(Math.round(x - 10 + (t >> 3) % 6), Math.round(gy - 4), 4, 1); ctx.fillRect(Math.round(x + 2 - (t >> 3) % 5), Math.round(gy - 3), 3, 1);
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = `rgba(120,200,255,${0.1 + Math.sin(t * 0.05) * 0.04})`; ctx.fillRect(Math.round(x - 16), Math.round(gy - 22), 32, 22);
  ctx.globalCompositeOperation = 'source-over';
}
