'use strict';
// ============================================================
//  Questline "Der Stein vom Blumenfruchtberg", Teil 2
//    Westwind und das Ende der Welt: die fünf Säulen, Buddha
//    Gao-Hof (Zhu Bajie), Fließsandfluss (Sha Wujing),
//    Meeresgrund und Kristallpalast (Ao Guang, Drachenkönig des Ostmeers)
// ============================================================

// ---------- Themen ----------
THEMES.endworld = Object.assign({}, THEMES.heaven, { bg: 'heaven', top: '#fff2c8', hi: '#ffd36b', body: '#e8d0a0', body2: '#dcc494',
  sky: ['#3a2450', '#5a2e5e', '#7a3a66', '#9a4a6a', '#c0606a', '#de7e66', '#f0a066', '#f8c470', '#fce092'], sun: [80, 120, 34, '#fff6d8', '#ffe0a0'] });
THEMES.sandcave = Object.assign({}, THEMES.cave, { bg: 'cave', body: '#4a3a2a', body2: '#433424', top: '#c8a868', hi: '#e8d098', plat: '#6a5034', trim: '#3a2a1a',
  haz: 'water', liq: ['#3a2a14', '#6a5028', '#a8884a', '#e8d8a8'], parts: 'dust' });
THEMES.deepsea = Object.assign({}, THEMES.cave, { bg: 'cave', indoor: false, body: '#1a3a4a', body2: '#163442', top: '#3a8a8a', hi: '#7ad8c8', plat: '#2a6a6a', trim: '#1a4a4a',
  haz: 'water', liq: ['#0a1a3a', '#1a3a6a', '#3a7ab8', '#bfe6ff'], parts: 'sparkle',
  sky: ['#02081a', '#040c22', '#06102a', '#081432', '#0a183a', '#0c1c42', '#0e204a', '#102452', '#12285a'], far: ['#0a1a3a', '#10244a'], mid: '#061028' });
THEMES.crystal = Object.assign({}, THEMES.palace, { bg: 'palace', body: '#1a3a6a', body2: '#163460', top: '#7af0ff', hi: '#c8faff', plat: '#2a5a8a', trim: '#7af0ff',
  sky: ['#06102a', '#081432', '#0a183a', '#0c1c42', '#0e204a', '#102452', '#12285a', '#142c62', '#16306a'], far: ['#0e204a', '#3a8ab8'], mid: '#061028' });

// ---------- Gebiete ----------
Object.assign(ROOMS, {
  // Nur mit der Purzelbaumwolke: weite Lücken zwischen Wolkeninseln
  westwind: { name: 'Westwind', realm: 'mensch', theme: 'heaven', cols: 96, rows: 14, map: [-13, 0, 4, 1],
    solid: [[0, 5, 7, 2], [29, 8, 5, 1], [56, 6, 5, 1], [90, 5, 6, 2]],
    haz: [[0, 13, 96, 1]],
    ene: [['raiju', 20, 4], ['raiju', 46, 3], ['raiju', 74, 4]],
    exits: [{ s: 'L', a: 2, b: 4, to: 'weltende' }, { s: 'R', a: 2, b: 4, to: 'maulbeerhain' }] },
  weltende: { name: 'Ende der Welt', realm: 'mensch', theme: 'endworld', cols: 96, rows: 14, map: [-17, 0, 4, 1],
    solid: [[0, 12, 84, 2], [84, 5, 12, 9]],
    plat: [[76, 8, 6]],
    shrine: [80, 12],
    exits: [{ s: 'R', a: 2, b: 4, to: 'westwind' }] },
  // Gao-Hof über den Reisterrassen
  gaohof: { name: 'Gao-Hof', realm: 'mensch', theme: 'rice', cols: 72, rows: 14, map: [9, -1, 3, 1],
    solid: [[0, 12, 32, 2], [36, 12, 36, 2], [62, 9, 10, 3]],
    plat: [[30, 8, 8], [48, 8, 6]],
    ene: [['oni', 14, 12], ['gaki', 22, 12], ['gaki', 44, 12], ['oni', 54, 12], ['gaki', 66, 9]],
    exits: [{ s: 'D', a: 32, b: 35, to: 'reisfelder' }],
    deco: [['scarecrow', 18, 12], ['scarecrow', 42, 12], ['lantern', 12, 12]] },
  // Fließsandfluss unter dem Kappa-Teich
  fliesssand: { name: 'Fließsandfluss', realm: 'mensch', theme: 'sandcave', cols: 96, rows: 14, map: [-6, 1, 4, 1],
    solid: [[0, 0, 14, 2], [18, 0, 78, 2], [0, 12, 24, 2], [30, 12, 20, 2], [56, 12, 16, 2], [78, 12, 18, 2], [36, 2, 3, 2], [64, 2, 4, 3]],
    plat: [[12, 8, 7], [25, 9, 4], [40, 7, 6], [51, 9, 4], [73, 9, 4]],
    haz: [[24, 13, 6, 1], [50, 13, 6, 1], [72, 13, 6, 1]],
    ene: [['kappa', 8, 12], ['kappa', 34, 12], ['kappa', 46, 12], ['kappa', 60, 12], ['kappa', 68, 12], ['kappa', 80, 12]],
    exits: [{ s: 'U', a: 14, b: 17, to: 'kappateich' }] },
  // Unter der Ostmeerküste
  meeresgrund: { name: 'Meeresgrund', realm: 'mensch', theme: 'deepsea', cols: 96, rows: 14, map: [28, 1, 4, 1],
    solid: [[0, 12, 96, 2], [20, 9, 4, 3], [60, 8, 5, 4], [0, 0, 3, 12]],
    plat: [[30, 8, 6], [42, 6, 8], [70, 7, 6], [84, 9, 5]],
    ene: [['kappa', 12, 12], ['kappa', 36, 12], ['onibi', 50, 6], ['kappa', 54, 12], ['onibi', 76, 5], ['kappa', 88, 12]],
    exits: [{ s: 'U', a: 44, b: 47, to: 'ostmeer' }, { s: 'R', a: 9, b: 11, to: 'kristallpalast' }],
    deco: [['ghostlamp', 26, 12], ['ghostlamp', 66, 12]] },
  kristallpalast: { name: 'Kristallpalast', realm: 'mensch', theme: 'crystal', cols: 72, rows: 14, map: [32, 1, 3, 1],
    solid: [[0, 12, 72, 2], [0, 0, 72, 2]],
    plat: [[20, 8, 8], [40, 8, 8]],
    shrine: [8, 12],
    exits: [{ s: 'L', a: 9, b: 11, to: 'meeresgrund' }],
    deco: [['throne', 64, 12], ['lamp', 16, 12], ['lamp', 34, 12], ['lamp', 50, 12]] },
});
Object.assign(KEYS, {
  wolke: { name: 'Purzelbaumwolke', sub: 'DER WEG DURCH DIE LUFT IST OFFEN', col: '#ffd86a' },
  sandpfad: { name: 'Bajies Wegweiser', sub: 'DER WEG IN DEN FLIESSSANDFLUSS', col: '#c8a868' },
  drachenruf: { name: 'Drachenruf', sub: 'DAS MEER LÄSST DICH HINDURCH', col: '#7af0ff' },
});

// ---------- Personen ----------
const BUDDHA = 'Buddha', ZHU = 'Zhu Bajie', SHA = 'Sha Wujing', AOGUANG = 'Ao Guang';
Object.assign(NPC_NAMES, { buddha: BUDDHA, bajie: ZHU, sha: SHA, aoguang: AOGUANG });
const ZHU_LOOK = { skin: '#e8a0a0', hair: '#2a1a1a', outfit: '#2a2a3a', accent: '#c8372d', race: 'rakshasa', weapon: 'kanabo', armor: 'gewand' };
const SHA_LOOK = { skin: '#6a8aa8', hair: '#c8372d', outfit: '#6a5a3a', accent: '#e8e0d0', race: 'mensch', weapon: 'guandao', armor: 'gewand' };
const AO_LOOK = { skin: '#3a8a7a', hair: '#e8e0d0', outfit: '#1a3a6a', accent: '#e8b43a', race: 'oniblut', weapon: 'guandao', armor: 'panzer' };
Object.assign(ROOM_NPCS, {
  gaohof: [{ id: 'bajie', name: ZHU, look: ZHU_LOOK, c: 7, r: 12, f: 1 }],
  fliesssand: [{ id: 'sha', name: SHA, look: SHA_LOOK, c: 88, r: 12, f: -1 }],
  kristallpalast: [{ id: 'aoguang', name: AOGUANG, look: AO_LOOK, c: 58, r: 12, f: -1 }],
});
// Fundstücke, die nur während eines Questziels daliegen
const QUEST_PICKUPS = [{ room: 'fliesssand', c: 42, r: 7, q: 'wk10', g: 1, name: 'Kette aus neun Schädeln', col: '#e8e0d0' }];
const PILLAR_COLS = [14, 26, 38, 50, 62], BUDDHA_X = 44 * TILE + 8;

// ---------- Die fünf Säulen: wehren sich nicht und brechen nicht ----------
class Saeule extends Enemy {
  constructor(x, y) {
    super(x, y);
    Object.assign(this, { kind: 'saeule', w: 24, h: 150, hp: 160, maxHp: 160, fly: true, grabbable: false, kbMul: 0, home: x, boss: true, awake: true,
      colors: ['#e8c8a8', '#f0dcd0', '#c8a088'] });
  }
  update() {
    if (this.dying || this.hp < 1) { this.dying = false; this.dyingT = 0; this.hp = 1; }
    super.update();
    this.x = this.home; this.vx = 0; this.vy = 0; this.y = this.baseY;
  }
  ai() {}
  animate() {}
  get cracked() { return this.hp <= 1; }
  drawBody(ctx, x, white) { drawFinger(ctx, x, this.y, white, this.cracked, G.frame); }
  draw(ctx) { this.drawBody(ctx, this.x + (this.flash > 0 ? (G.frame % 2 ? 1 : -1) : 0), this.flash > 0 ? '#ffffff' : null);
    if (!this.cracked) { const w = 22, x = Math.round(this.x - w / 2), y = Math.round(this.y - this.h - 8);
      ctx.fillStyle = '#1a0f24'; ctx.fillRect(x - 1, y - 1, w + 2, 4); ctx.fillStyle = '#e8b43a'; ctx.fillRect(x, y, Math.round(w * this.hp / this.maxHp), 2); } }
}
function drawFinger(ctx, x, gy, white, cracked, t) {
  const c = col => white || col;
  vbox(ctx, x - 13, gy - 150, 26, 150, c('#e8c8a8'), 2);
  vbox(ctx, x - 13, gy - 150, 6, 150, c('#f0d8c0'), 0);
  for (const k of [52, 102]) { vbox(ctx, x - 13, gy - k, 26, 3, c('#c8a088'), 0); vbox(ctx, x - 6, gy - k - 5, 12, 2, c('#d8b498'), 0); }
  vbox(ctx, x - 9, gy - 158, 18, 12, c('#f4e0d8'), 2);                 // Fingernagel
  if (cracked && !white) { ctx.fillStyle = '#a8806a'; for (const [dx, dy, h] of [[-4, 30, 14], [3, 70, 10], [-2, 120, 12]]) ctx.fillRect(Math.round(x + dx), Math.round(gy - dy), 1, h); }
}
// Buddha, riesig hinter den Fingern
function drawBuddha(ctx, cx, gy, a, t) {
  ctx.globalAlpha = a;
  ctx.globalCompositeOperation = 'lighter';
  for (let r = 70; r > 20; r -= 12) { ctx.fillStyle = `rgba(255,210,120,${0.05 + (70 - r) * 0.001})`; ctx.fillRect(cx - r, gy - 176 - r, r * 2, r * 2); }
  ctx.globalCompositeOperation = 'source-over';
  vbox(ctx, cx - 74, gy - 128, 22, 128, '#e0a838', 3); vbox(ctx, cx + 52, gy - 128, 22, 128, '#e0a838', 3);   // Arme
  vbox(ctx, cx - 56, gy - 150, 112, 24, '#f0c24a', 3);                   // Schultern
  vbox(ctx, cx - 60, gy - 130, 120, 130, '#f0c24a', 3);                  // Oberkörper
  for (let i = 0; i < 10; i++) vbox(ctx, cx - 62 + i * 9, gy - 152 + i * 12, 30, 14, '#b8302a', 1);   // rote Schärpe über die Schulter
  vbox(ctx, cx - 60, gy - 30, 120, 30, '#b8302a', 2);                    // Gewand im Schoß
  ctx.fillStyle = '#c8902a'; ctx.fillRect(cx - 2, gy - 120, 4, 3); ctx.fillRect(cx - 14, gy - 100, 8, 2); ctx.fillRect(cx + 6, gy - 100, 8, 2);
  vbox(ctx, cx - 10, gy - 166, 20, 18, '#e8b43a', 2);                    // Hals
  vbox(ctx, cx - 24, gy - 212, 48, 50, '#f0c24a', 3);                    // Kopf
  vbox(ctx, cx - 31, gy - 200, 8, 32, '#e0a838', 2); vbox(ctx, cx + 23, gy - 200, 8, 32, '#e0a838', 2);   // lange Ohren
  vbox(ctx, cx - 18, gy - 226, 36, 16, '#3a2a5a', 3);                    // Haarknoten
  vbox(ctx, cx - 8, gy - 236, 16, 12, '#3a2a5a', 3);
  ctx.fillStyle = '#8a5a1a';
  ctx.fillRect(cx - 15, gy - 190, 10, 2); ctx.fillRect(cx + 5, gy - 190, 10, 2);   // geschlossene Augen
  ctx.fillRect(cx - 5, gy - 174, 10, 2);                                   // Lächeln
  ctx.fillStyle = '#ff6a4a'; ctx.fillRect(cx - 2, gy - 202, 4, 4);         // Stirnpunkt
  ctx.globalAlpha = 1;
}

// ---------- Questline, Teil 6 bis 13 ----------
const WK2_QUESTS = {
  wk6: { line: 'wukong', part: 6, from: 'npc', name: 'Bis ans Ende der Welt',
    desc: 'Subhuti schickt dich nach Westen, bis die Welt aufhört. Hinter dem Maulbeerhain führt ein Weg durch die Luft, den nur die Purzelbaumwolke schafft.',
    goals: [{ t: 'visit', room: 'weltende', text: 'Flieg nach Westen bis ans Ende der Welt (oben links im Maulbeerhain)' },
      { t: 'saeulen', text: 'Kämpfe gegen die fünf Säulen' }, { t: 'talk', npc: 'buddha' }],
    reward: { xp: 1500, pts: 1 },
    intro: [[null, 'Nach Westen, bis die Welt aufhört. Oben über dem Maulbeerhain zieht ein Wind nach Westen. Mit der Wolke müsste es gehen.']],
    outro: [[BUDDHA, 'Du fragst nach dem Stein auf dem Blumenfruchtberg. Ich kenne ihn. Aus ihm wurde einst ein Affe geboren, der sich König nannte und den Himmel stürmte.'],
      [BUDDHA, 'Ich hielt ihn fünfhundert Jahre unter einem Berg fest. Dann zog er nach Westen, mit drei Gefährten, und fand Erleuchtung.'],
      [BUDDHA, 'Doch am Ende ging er heim, und sein Herz wurde wieder zu Stein. Warum, das sollen dir die erzählen, die mit ihm gegangen sind.'],
      [BUDDHA, 'Such zuerst Zhu Bajie. Er lebt auf dem Gao-Hof, über den Reisterrassen.']] },
  wk7: { line: 'wukong', part: 7, from: 'npc', name: 'Der Marschall',
    desc: 'Zhu Bajie war einst Marschall der Himmelsflotte und reiste mit dem Affen nach Westen. Er lebt auf dem Gao-Hof, oben über den Reisterrassen.',
    goals: [{ t: 'visit', room: 'gaohof', text: 'Geh zum Gao-Hof (oben über den Reisterrassen)' }, { t: 'talk', npc: 'bajie' }],
    reward: { xp: 600 },
    outro: [[ZHU, 'Wer stört? Ich schlafe! ... Ein Affe? Oh nein. Nicht schon wieder ein Affe.'],
      [ZHU, 'Du willst über den alten Affen reden? Mit leerem Magen rede ich über gar nichts.']] },
  wk8: { line: 'wukong', part: 8, from: 'npc', name: 'Ein Schwein hat Hunger',
    desc: 'Oni plündern den Gao-Hof, und Bajie hat Hunger. Vertreibe die Plünderer und bring ihm drei Onigiri. Die gibt es beim Händler in Kirihara.',
    goals: [{ t: 'kill', room: 'gaohof', n: 5 }, { t: 'give', npc: 'bajie', item: 'onigiri', amount: 3, text: 'Bring Zhu Bajie 3 Onigiri' }],
    reward: { xp: 900 },
    intro: [[ZHU, 'Die Oni da draußen fressen mir alles weg. Und ich bin zu... beschäftigt. Jag sie weg und bring mir drei Onigiri. Dann reden wir.']],
    outro: [[ZHU, 'Mmh. Gut. Also, der Affe. Er hat mich auf der ganzen Reise verprügelt, wenn ich faul war. Also immer.'],
      [ZHU, 'Aber er hat uns alle beschützt. Als wir im Westen ankamen, war er erleuchtet. Trotzdem war er unruhig.'],
      [ZHU, 'Er hat gesagt: Ohne meinen Stab und meine Rüstung bin ich nur ein Stein mit Gedanken. Kurz danach war er verschwunden.'],
      [ZHU, 'Frag Sha Wujing, der hört besser zu als ich. Er haust im Fließsandfluss unter dem Kappa-Teich. Ich hab den Weg für dich freigemacht.']] },
  wk9: { line: 'wukong', part: 9, from: 'npc', name: 'Der Mönch im Fluss',
    desc: 'Sha Wujing lebt im Fließsandfluss. Der Weg führt durch ein Loch im Boden des Kappa-Teichs.',
    goals: [{ t: 'visit', room: 'fliesssand', text: 'Geh in den Fließsandfluss (Loch im Kappa-Teich)' }, { t: 'talk', npc: 'sha' }],
    reward: { xp: 700 },
    outro: [[SHA, 'Bruder Bajie hat dich geschickt? Er schickt nie jemanden. Er muss dich mögen.'],
      [SHA, 'Ich erzähle dir, was ich weiß. Aber zuerst: Die Kappas haben meine Kette gestohlen. Neun Schädel, ich trage sie seit tausend Jahren.']] },
  wk10: { line: 'wukong', part: 10, from: 'npc', name: 'Neun Schädel',
    desc: 'Die Kappas im Fließsandfluss haben Sha Wujings Kette gestohlen. Besiege sie und finde die Kette.',
    goals: [{ t: 'kill', kind: 'kappa', room: 'fliesssand', n: 6 }, { t: 'find', text: 'Finde die Kette (auf der hohen Plattform im Fluss)' }, { t: 'talk', npc: 'sha' }],
    reward: { xp: 1000, pts: 1 },
    outro: [[SHA, 'Meine Kette. Danke. Jetzt zu deinem Stein.'],
      [SHA, 'Als der große Bruder heimkehrte, gaben ihm die Drachenkönige seine Rüstung zurück: ein goldenes Kettenhemd, eine Kappe aus Phönixfedern und Stiefel, die auf Wolken gehen.'],
      [SHA, 'Doch drei Bestien haben sie ihm geraubt, als er schlief. Ohne die Rüstung zerfiel er zu Stein.'],
      [SHA, 'Geh zum Drachenkönig des Ostmeers. Sein Palast liegt unter der Ostmeerküste. Ich gebe dir den Drachenruf, dann lässt dich das Meer hindurch.']] },
  wk11: { line: 'wukong', part: 11, from: 'npc', name: 'Der Drachenkönig',
    desc: 'Ao Guang, der Drachenkönig des Ostmeers, wohnt im Kristallpalast. Mit dem Drachenruf öffnet sich an der Ostmeerküste ein Weg nach unten.',
    goals: [{ t: 'visit', room: 'kristallpalast', text: 'Tauch zum Kristallpalast (Loch an der Ostmeerküste)' }, { t: 'talk', npc: 'aoguang' }],
    reward: { xp: 800 },
    outro: [[AOGUANG, 'Ich bin Ao Guang, König des Ostmeers. Meine Brüder herrschen über die anderen drei Meere, heute spreche ich für alle vier.'],
      [AOGUANG, 'Ein Affe in meinem Palast. Beim letzten Mal hat mir einer die Säule geklaut, die mein Meer zusammenhielt.'],
      [AOGUANG, 'Bevor ich dir etwas sage: Seit er fort ist, ist das Meer unruhig. Mach Ordnung am Meeresgrund.']] },
  wk12: { line: 'wukong', part: 12, from: 'npc', name: 'Unruhe im Meer',
    desc: 'Am Meeresgrund treiben Kappas und Irrlichter ihr Unwesen. Räume auf und kehre zu Ao Guang zurück.',
    goals: [{ t: 'kill', room: 'meeresgrund', n: 6 }, { t: 'talk', npc: 'aoguang' }],
    reward: { xp: 1200 },
    outro: [[AOGUANG, 'Das Meer ist ruhig. Gut. Nun hör zu.'],
      [AOGUANG, 'Die drei Bestien, die seine Rüstung raubten: ein goldenes Panzer-Nashorn, ein Falke mit brennenden Flügeln und ein Hirsch, der durch die Luft läuft.'],
      [AOGUANG, 'Sie schlafen, solange niemand stark genug ist, sie zu suchen. Und meine alte Säule, Ruyi Jingu Bang, liegt in einer tiefen Höhle im Dschungel.'],
      [AOGUANG, 'Kehr zu Buddha zurück. Er wird wissen, ob du bereit bist.']] },
  wk13: { line: 'wukong', part: 13, from: 'npc', name: 'Ausgebildet',
    desc: 'Du hast mit allen gesprochen, die den Affen kannten. Kehre zu Buddha ans Ende der Welt zurück.',
    goals: [{ t: 'talk', npc: 'buddha', text: 'Sprich mit Buddha am Ende der Welt' }],
    reward: { xp: 2000, pts: 2 },
    outro: [[BUDDHA, 'Du hast mit allen gesprochen, die ihn kannten. Du hast zugehört, gekämpft und gelernt. Du bist so weit.'],
      [BUDDHA, 'Spürst du es? Irgendwo da draußen sind drei Bestien erwacht.']] },
};
for (const id in WK2_QUESTS) { const Q = WK2_QUESTS[id]; Q.id = id; if (!Q.reward.mon) Q.reward.mon = Math.max(30, Math.round(Q.reward.xp / 3 / 5) * 5); QUESTS[id] = Q; }
for (const Q of Object.values(QUESTS).filter(o => o.line === 'wukong')) {
  Q.total = Object.values(QUESTS).filter(o => o.line === 'wukong').length;
  const nx = Object.values(QUESTS).find(o => o.line === 'wukong' && o.part === Q.part + 1);
  Q.next = nx ? nx.id : undefined;
}
for (const [id, name, tier, how, ok] of [
  ['buddhahand', 'In Buddhas Hand', 'e', 'Gegen die fünf Säulen gekämpft.', () => !!(Save.data.wk && Save.data.wk.pillars)],
  ['gefaehrte', 'Freund der Pilger', 'e', 'Zhu Bajie, Sha Wujing und Ao Guang geholfen.', () => Quests.done('wk12')],
  ['ausgebildet', 'Ausgebildet', 'l', 'Alles über den Stein erfahren.', () => Quests.done('wk13')],
]) TITLES.push({ id, name, tier, how, ok, col: TITLE_TIERS[tier].col });

// ---------- Ablauf ----------
const Westen = {
  pillars: [], reveal: 0,
  curGoal(npc, t) {      // laufendes Ziel dieser Art (z. B. 'give' bei Bajie)
    for (const id of Object.keys(Quests.data.act)) { const g = Quests.goal(id); if (g && g.t === t && (!npc || g.npc === npc)) return id; }
    return null;
  },
  load(id) {
    const D = Wukong.data();
    this.pillars = []; this.reveal = D.pillars ? 1 : 0;
    if (id === 'weltende' && !D.pillars) for (const c of PILLAR_COLS) {
      const p = new Saeule(c * TILE + 8, 12 * TILE); p.baseY = p.y; this.pillars.push(p); G.enemies.push(p);
    }
    if (id === 'weltende' && !D.endSeen) {
      D.endSeen = true; Save.write();
      Story.talk([G.player.look.name, 'Fünf Säulen, so hoch wie der Himmel. Hier endet die Welt? Dann bin ich weiter gekommen als jeder vor mir!'],
        [G.player.look.name, 'Die schlage ich um. Damit jeder weiß, dass ich hier war.']);
    }
  },
  update(R, near, press) {
    const id = Explore.roomId, D = Wukong.data(), W = Explore.world(), P = G.player;
    // Schlüssel aus dem Fortschritt
    const want = [['wolke', Wukong.hasCloud()], ['sandpfad', Quests.known('wk9')], ['drachenruf', Quests.known('wk11')]];
    for (const [k, ok] of want) if (ok && !W.keys.includes(k)) { W.keys.push(k); Save.write(); }
    // alte Spielstände: nach Subhuti geht es weiter
    if (Quests.done('wk5') && !Quests.known('wk6') && !Story.talking) Quests.start('wk6');
    // Säulen: alle angeknackst -> Buddha erscheint
    if (id === 'weltende' && !D.pillars && this.pillars.length && this.pillars.every(p => p.cracked)) {
      D.pillars = true; Save.write();
      for (const p of this.pillars) p.dead = true;
      this.pillars = [];
      G.shake = 12; G.msg = { text: 'DAS SIND KEINE SÄULEN', t: 200 };
      FX.burst(BUDDHA_X, 60, ['#ffd36b', '#ffffff', '#ffb070'], 60, 3.4, 2, 60, -0.02);
      Story.talk([null, 'Die Säulen bewegen sich. Sie krümmen sich. Das sind Finger.'],
        [BUDDHA, 'Kleiner Affe. Du bist in meine Hand gesprungen und hast meine Finger verprügelt.'],
        [BUDDHA, 'Genau wie er damals. Komm näher und sprich mit mir.']);
      Quests.on('saeulen');
    }
    if (D.pillars && this.reveal < 1) this.reveal = Math.min(1, this.reveal + 0.01);
    // Buddha ansprechen
    if (id === 'weltende' && D.pillars && Math.abs(P.x - BUDDHA_X) < 60 && P.y > 9 * TILE && press()) this.talkBuddha();
    // Fundstücke
    for (const F of QUEST_PICKUPS) if (F.room === id && this.pickupOn(F) && near(F.c * TILE + 8, F.r * TILE) && press()) {
      Quests.advance(F.q); G.msg = { text: F.name.toUpperCase(), sub: 'QUESTGEGENSTAND', t: 160 };
      FX.burst(F.c * TILE + 8, F.r * TILE - 8, [F.col, '#ffffff'], 20, 2, 2, 24, -0.02);
    }
  },
  pickupOn(F) { const s = Quests.data.act[F.q]; return !!s && s.g === F.g; },
  talkBuddha() {
    if (Quests.talkTo('buddha')) return;
    const D = Quests.data, cur = Object.keys(D.act).find(q => QUESTS[q] && QUESTS[q].line === 'wukong');
    Story.talk([BUDDHA, cur ? QUESTS[cur].desc : 'Ruhig, kleiner Affe. Alles, was du suchst, findest du nicht hier, sondern unterwegs.']);
  },
  // Gespräch mit Gefährten: erst Gaben, dann Quest, sonst ein paar eigene Worte
  companion(npc, name, idle) {
    const gid = this.curGoal(npc, 'give');
    if (gid) {
      const g = Quests.goal(gid);
      if (Items.count(g.item) >= g.amount) { Items.take(g.item, g.amount); Quests.advance(gid); }
      else Story.talk([name, `Ich warte noch auf ${g.amount} ${CONSUMABLES[g.item].name}. Du hast erst ${Items.count(g.item)}.`]);
      return;
    }
    if (Quests.talkTo(npc)) return;
    const cur = Object.keys(Quests.data.act).find(q => QUESTS[q] && QUESTS[q].line === 'wukong');
    Story.talk([name, cur && QUESTS[cur].goals.some(g => g.npc === npc || g.room === Explore.roomId) ? QUESTS[cur].desc : idle[(G.frame >> 6) % idle.length]]);
  },
  draw(ctx, R) {
    const id = Explore.roomId, t = G.frame, P = G.player, D = Wukong.data();
    if (id === 'weltende' && D.pillars) {
      ctx.save(); ctx.beginPath(); ctx.rect(G.cam.x - 10, -40, VW + 20, 12 * TILE + 40); ctx.clip();   // steigt hinter dem Boden auf
      drawBuddha(ctx, BUDDHA_X, 12 * TILE + 44 + Math.round((1 - this.reveal) * 120), this.reveal, t);
      ctx.restore();
      for (const c of PILLAR_COLS) drawFinger(ctx, c * TILE + 8, 12 * TILE, null, false, t);
      if (Math.abs(P.x - BUDDHA_X) < 60 && P.y > 9 * TILE && !Story.talking) pixelText(ctx, Story.fmt('{interact} REDEN'), P.x, P.y - 56, '#ffd36b', 'center');
      else if (this.curGoal('buddha', 'talk')) pixelText(ctx, '?', BUDDHA_X, 12 * TILE - 250 - ((t >> 4) % 2) * 2, '#e8b43a', 'center', 16);
    }
    if (id === 'gaohof') drawFarmhouse(ctx, 3 * TILE, 12 * TILE);
    for (const F of QUEST_PICKUPS) if (F.room === id && this.pickupOn(F)) {
      const x = F.c * TILE + 8, y = F.r * TILE - 4 + Math.sin(t * 0.08) * 2;
      for (let i = 0; i < 9; i++) vbox(ctx, x - 9 + i * 2, y - 4 + Math.abs(i - 4) * 0.6, 2, 2, F.col, 0);
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,240,200,0.12)'; ctx.fillRect(x - 12, y - 12, 24, 16); ctx.globalCompositeOperation = 'source-over';
      if (Math.abs(P.x - x) < 22 && Math.abs(P.y - F.r * TILE) < 26) pixelText(ctx, Story.fmt('{interact} NEHMEN'), x, y - 22, '#ffd36b', 'center');
    }
    // ? über Gefährten, die auf dich warten
    for (const v of Wukong.npcs) if (v.npcId !== 'subhuti' && v.npcId !== 'schueler' && (this.curGoal(v.npcId, 'talk') || this.curGoal(v.npcId, 'give'))
      && !(Math.abs(P.x - v.x) < 30 && Math.abs(P.y - v.y) < 26)) pixelText(ctx, '?', v.x, v.y - 62 - ((t >> 4) % 2) * 2, '#e8b43a', 'center', 16);
  },
};
Explore.hooks.push(Westen);
Object.assign(WK_TALK, {
  bajie: () => Westen.companion('bajie', ZHU, ['Wenn du Pfirsiche findest, denk an mich.', 'Mittagsschlaf ist auch eine Art von Erleuchtung.', 'Der Affe? Der fehlt mir. Sag ihm das bloß nicht.']),
  sha: () => Westen.companion('sha', SHA, ['Der Fluss ist ruhig heute.', 'Grüß Bruder Bajie von mir. Und weck ihn nicht.', 'Der große Bruder hat nie aufgegeben. Du auch nicht.']),
  aoguang: () => Westen.companion('aoguang', AOGUANG, ['Mein Palast steht dir offen. Meine Schatzkammer nicht.', 'Die Fische erzählen, dass du gut kämpfst.']),
});

// Bauernhaus auf dem Gao-Hof
function drawFarmhouse(ctx, x, gy) {
  vbox(ctx, x - 4, gy - 30, 72, 30, '#8a6a44', 2);
  vbox(ctx, x - 12, gy - 46, 88, 18, '#c8a860', 2);
  vbox(ctx, x - 6, gy - 54, 76, 10, '#b89a58', 2);
  vbox(ctx, x + 26, gy - 22, 14, 22, '#4a3424', 1);
  vbox(ctx, x + 6, gy - 22, 12, 9, '#f3e9dc', 1); vbox(ctx, x + 48, gy - 22, 12, 9, '#f3e9dc', 1);
}
