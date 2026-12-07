'use strict';
// ============================================================
//  Quests
//  Drei Arten:  Questbrett (in Städten, frei wählbar, höchstens 3 gleichzeitig)
//               Personen (z. B. Hana die Reisende in Kirihara)
//               Ereignisse (starten von selbst, z. B. beim Betreten eines Gebiets)
//  Questlines: mehrere Teile hintereinander, der nächste Teil startet,
//  sobald der vorige abgeschlossen ist.
//  Ziele werden der Reihe nach erfüllt:
//    kill {kind?, room?, n}  visit {room}  rest {room}  explore {n}  chest {n}
//    combo {n}  boss {id}  relic {id}  talk {npc}
// ============================================================

const HANA = 'Hana die Reisende';
const HANA_LOOK = { skin: '#e8c09a', hair: '#2a1a1a', outfit: '#2f6b6a', accent: '#e0a040', weapon: 'bo' };
const BOARD_X = 1600, HANA_X = 1690;
const BOARD_MAX = 3;
const NPC_NAMES = { hana: HANA, elder: ELDER };

const QUEST_LINES = {
  hana: { name: 'Die Reisende', col: '#7fd6c8' },
  waechter: { name: 'Der verlorene Wächter', col: '#c9b4ff' },
  kirsch: { name: 'Fluch der Kirschblüte', col: '#ff9ac0' },
};

const QUESTS = {
  // ---------- Questline: Hana die Reisende ----------
  hana1: { line: 'hana', part: 1, from: 'npc', name: 'Erste Schritte',
    desc: 'Hana will wissen, wie es westlich von Kirihara aussieht. Sieh dich im Bambushain und am Kappa-Teich um.',
    goals: [{ t: 'visit', room: 'bambus' }, { t: 'visit', room: 'kappateich' }, { t: 'talk', npc: 'hana' }],
    reward: { xp: 150 },
    intro: [[HANA, 'Du bist von hier? Ich bin Hana. Ich ziehe durch die Länder und zeichne Karten.'],
      [HANA, 'Seit der Riss sich geöffnet hat, stimmt keine davon mehr. Schau dir den Bambushain und den Kappa-Teich an und erzähl mir, was du gesehen hast.']],
    outro: [[HANA, 'Kappas, mitten im Teich? Und der Bambus wächst schief, als hätte ihn etwas gedrückt. Das schreib ich auf.']] },
  hana2: { line: 'hana', part: 2, from: 'npc', name: 'Ärger am Teich',
    desc: 'Die Kappas am Teich lauern Reisenden auf. Vertreibe sie.',
    goals: [{ t: 'kill', kind: 'kappa', room: 'kappateich', n: 6 }, { t: 'talk', npc: 'hana' }],
    reward: { xp: 250, pts: 1 },
    intro: [[HANA, 'Ich will die Wasserstelle am Teich in die Karte eintragen, aber die Kappas ziehen jeden ins Wasser.'],
      [HANA, 'Besiege sechs von ihnen. Dann ist der Weg sicher.']],
    outro: [[HANA, 'Sechs Kappas! Die Händler werden sich freuen. Hier, ein kleiner Dank.']] },
  hana3: { line: 'hana', part: 3, from: 'npc', name: 'Der Fuchsschrein',
    desc: 'Hinter dem Teich liegt der Fuchswald von Inari. Hana sagt, dort steht ein alter Schrein. Ruhe dich an ihm aus.',
    goals: [{ t: 'visit', room: 'fuchswald' }, { t: 'rest', room: 'fuchswald' }, { t: 'talk', npc: 'hana' }],
    reward: { xp: 400, hp: 10 },
    intro: [[HANA, 'Im Fuchswald soll ein Schrein von Inari stehen. Die Füchse dort sind alt und klug.'],
      [HANA, 'Raste an dem Schrein. Wenn er noch Kraft hat, spürst du es.']],
    outro: [[HANA, 'Der Schrein lebt noch? Dann sind die Götter nicht ganz verschwunden. Nimm das, es ist mir mal von einem Fuchs geschenkt worden.']] },
  hana4: { line: 'hana', part: 4, from: 'npc', name: 'Nebel über dem Wald',
    desc: 'Im Nebelwald verirren sich Reisende. Räume die Wege frei.',
    goals: [{ t: 'visit', room: 'nebelwald' }, { t: 'kill', room: 'nebelwald', n: 8 }, { t: 'talk', npc: 'hana' }],
    reward: { xp: 600, hp: 15 },
    intro: [[HANA, 'Nördlich vom Bambushain liegt der Nebelwald. Keine meiner Karten reicht so weit.'],
      [HANA, 'Dort hausen Wesen, die man im Nebel erst sieht, wenn es zu spät ist. Besiege acht von ihnen.']],
    outro: [[HANA, 'Du bist zurück, und gar nicht verirrt! Mit dir an der Seite könnte ich die ganze Welt zeichnen.']] },
  hana5: { line: 'hana', part: 5, from: 'npc', name: 'Der Keiler im Hain',
    desc: 'Hinter dem Fuchswald liegt der Maulbeerhain. Dort wütet Fengxi, ein riesiger Keiler. Besiege ihn.',
    goals: [{ t: 'boss', id: 'fengxi' }, { t: 'talk', npc: 'hana' }],
    reward: { xp: 1500, pts: 2, w: ['guandao', 'kanabo', 'jian', 'bo', 'tanto'] },
    intro: [[HANA, 'Eine letzte Bitte. Im Maulbeerhain, hinter dem Fuchswald, lebt Fengxi, ein Keiler so groß wie ein Haus.'],
      [HANA, 'Er frisst alles, was wächst, und ich komme nicht an ihm vorbei. Sei vorsichtig, er wird wütend, wenn er verletzt ist.']],
    outro: [[HANA, 'Fengxi ist besiegt? Dann ist meine Karte endlich fertig.'],
      [HANA, 'Diese Waffe habe ich jahrelang mitgeschleppt. Bei dir ist sie besser aufgehoben. Danke, wirklich.']] },

  // ---------- Questline: Der verlorene Wächter (Ereignis: Kranichpass betreten) ----------
  waechter1: { line: 'waechter', part: 1, from: 'event', name: 'Ein Geist am Pass',
    desc: 'Am Kranichpass ist dir der Geist eines Wächters erschienen. Er kann nicht ruhen, solange Dämonen seinen Pass besetzen.',
    goals: [{ t: 'kill', room: 'kranichpass', n: 5 }],
    reward: { xp: 300 },
    intro: [['Geist eines Wächters', 'Du... du kannst mich sehen? Ich habe diesen Pass bewacht, bis die Dämonen kamen.'],
      ['Geist eines Wächters', 'Vertreibe sie. Fünf genügen, dann flieht der Rest.']] },
  waechter2: { line: 'waechter', part: 2, from: 'event', name: 'Zum Gipfel',
    desc: 'Der Geist will den Gipfel des Kunlun noch einmal sehen. Bring ihn zum Schrein dort oben und raste.',
    goals: [{ t: 'visit', room: 'gipfel' }, { t: 'rest', room: 'gipfel' }],
    reward: { xp: 400 },
    intro: [['Geist eines Wächters', 'Danke. Eine Sache noch: Bring mich zum Schrein auf dem Gipfel. Von dort konnte ich früher bis zum Meer sehen.']] },
  waechter3: { line: 'waechter', part: 3, from: 'event', name: 'Die letzte Nachricht',
    desc: 'Der Geist hat Frieden gefunden. Seine letzte Bitte: Erzähle dem Ältesten in Kirihara von ihm.',
    goals: [{ t: 'talk', npc: 'elder' }],
    reward: { xp: 500, a: ['panzer', 'lamellen'] },
    intro: [['Geist eines Wächters', 'Das Meer... genau wie früher. Sag dem Ältesten in Kirihara, dass Shiro seinen Posten nie verlassen hat.']],
    outro: [[ELDER, 'Shiro? Er war mein Freund, als wir jung waren. Er ist nie vom Pass zurückgekommen.'],
      [ELDER, 'Seine Rüstung liegt seit Jahren bei mir. Er hätte gewollt, dass du sie trägst.']] },

  // ---------- Questline: Fluch der Kirschblüte (Ereignis: Kirschhügel betreten) ----------
  kirsch1: { line: 'kirsch', part: 1, from: 'event', name: 'Welke Blüten',
    desc: 'Die Kirschbäume welken mitten im Frühling. Die Kappas am Hügel vergiften das Wasser.',
    goals: [{ t: 'kill', kind: 'kappa', room: 'kirschhuegel', n: 5 }],
    reward: { xp: 300 },
    intro: [[null, 'Die Blüten fallen schwarz zu Boden. Am Bach hocken Kappas und trüben das Wasser.']] },
  kirsch2: { line: 'kirsch', part: 2, from: 'event', name: 'Die Quelle',
    desc: 'Das Wasser des Hügels kommt vom Kranichsee. Sieh nach, ob die Quelle noch rein ist, und raste am Schrein.',
    goals: [{ t: 'visit', room: 'kranichsee' }, { t: 'rest', room: 'kranichsee' }],
    reward: { xp: 400, hp: 10 },
    intro: [[null, 'Das Wasser riecht immer noch faulig. Es fließt vom Kranichsee herunter.']] },
  kirsch3: { line: 'kirsch', part: 3, from: 'event', name: 'Hunger im Nebel',
    desc: 'Am Schrein hast du gespürt, woher der Fluch kommt: Gaki, hungrige Geister, ziehen aus dem Nebelwald Leben aus dem Land.',
    goals: [{ t: 'kill', kind: 'gaki', room: 'nebelwald', n: 5 }],
    reward: { xp: 700, pts: 1 },
    intro: [[null, 'Am Schrein wird es kalt. Aus dem Nebelwald zieht ein Hunger herüber, der nicht von dieser Welt ist.']],
    outro: [[null, 'Der Hunger ist verschwunden. Irgendwo am Kirschhügel öffnen sich die ersten Blüten wieder.']] },

  // ---------- Der Älteste: Gōzans Relikt ----------
  gozan1: { from: 'npc', name: 'Das Erbe des Kommandanten',
    desc: 'Gōzan ist besiegt, aber seine Oni ziehen noch durchs Land. Der Älteste verwahrt Gōzans Kriegshorn und gibt es dem, der seine Krieger vertreibt.',
    goals: [{ t: 'kill', kind: 'oni', n: 10 }, { t: 'talk', npc: 'elder' }],
    reward: { xp: 600, it: 'r_gozan' },
    intro: [[ELDER, 'Als du Gōzan besiegt hast, ist sein Kriegshorn im Dorf liegen geblieben. Es hat eine seltsame Kraft.'],
      [ELDER, 'Seine Oni streifen noch immer durchs Land. Besiege zehn von ihnen, dann gehört das Horn dir.']],
    outro: [[ELDER, 'Zehn Oni! Kirihara ist dir zweimal etwas schuldig. Nimm das Horn. Wenn du es bläst, bebt die Erde.']] },

  // ---------- Einzelne Ereignisse ----------
  e_keiler: { from: 'event', name: 'Spuren eines Riesen',
    desc: 'Im Maulbeerhain sind die Bäume umgerissen, die Erde ist aufgewühlt. Was immer das war, es ist noch hier.',
    goals: [{ t: 'boss', id: 'fengxi' }],
    reward: { xp: 400 },
    intro: [[null, 'Umgerissene Bäume, Hufspuren so groß wie ein Fass... und ein Grollen, das den Boden zittern lässt.']] },
  e_nebel: { from: 'event', name: 'Der Steinaffe',
    desc: 'Irgendwo im Nebelwald soll eine Statue des Affenkönigs stehen. Finde sie und berühre sie.',
    goals: [{ t: 'relic', id: 'wandel' }],
    reward: { xp: 400 },
    intro: [[null, 'Im Nebel blitzt etwas Goldenes. Man erzählt sich, hier stehe die Statue eines Affen, der 72 Gestalten kannte.']] },

  // ---------- Questbrett in Kirihara ----------
  b_kappa: { from: 'board', rep: true, name: 'Kappa-Plage', desc: 'Fischer klagen über Kappas. Besiege 8, egal wo.',
    goals: [{ t: 'kill', kind: 'kappa', n: 8 }], reward: { xp: 300 } },
  b_gaki: { from: 'board', rep: true, name: 'Hungrige Geister', desc: 'Gaki plündern die Reisvorräte. Besiege 10.',
    goals: [{ t: 'kill', kind: 'gaki', n: 10 }], reward: { xp: 350 } },
  b_oni: { from: 'board', rep: true, name: 'Oni-Jagd', desc: 'Oni-Krieger streifen durchs Land. Besiege 4.',
    goals: [{ t: 'kill', kind: 'oni', n: 4 }], reward: { xp: 450 } },
  b_raiju: { from: 'board', rep: true, name: 'Donnerbiester', desc: 'Raiju haben einen Stall in Brand gesetzt. Besiege 5.',
    goals: [{ t: 'kill', kind: 'raiju', n: 5 }], reward: { xp: 400 } },
  b_chest: { from: 'board', name: 'Schatzsucher', desc: 'Ein Händler kauft alte Funde. Öffne 3 Truhen, die du noch nicht kennst.',
    goals: [{ t: 'chest', n: 3 }], reward: { xp: 500, pts: 1 } },
  b_explore: { from: 'board', name: 'Kartograph gesucht', desc: 'Entdecke 4 Orte, an denen du noch nie warst.',
    goals: [{ t: 'explore', n: 4 }], reward: { xp: 600, pts: 1 } },
  b_combo: { from: 'board', name: 'Schwertkunst', desc: 'Der Fechtlehrer will etwas sehen: eine Kette von 30 Treffern an echten Gegnern.',
    goals: [{ t: 'combo', n: 30 }], reward: { xp: 500, pts: 1 } },
  b_fengxi: { from: 'board', name: 'Kopfgeld: Fengxi', desc: 'Belohnung für den, der den Riesenkeiler im Maulbeerhain besiegt.',
    goals: [{ t: 'boss', id: 'fengxi' }], reward: { xp: 800, hp: 10 } },
};
for (const id in QUESTS) { const Q = QUESTS[id]; Q.id = id; if (Q.reward && !Q.reward.mon) Q.reward.mon = Math.max(30, Math.round(Q.reward.xp / 3 / 5) * 5); }
// nächster Teil einer Questline
for (const id in QUESTS) {
  const Q = QUESTS[id];
  if (!Q.line) continue;
  Q.total = Object.values(QUESTS).filter(o => o.line === Q.line).length;
  const nx = Object.values(QUESTS).find(o => o.line === Q.line && o.part === Q.part + 1);
  if (nx) Q.next = nx.id;
}

// Gebiet betreten -> Quest beginnt (wenn die Bedingung stimmt)
const QUEST_TRIGGERS = [
  { room: 'kranichpass', q: 'waechter1' },
  { room: 'kirschhuegel', q: 'kirsch1' },
  { room: 'maulbeerhain', q: 'e_keiler', if: () => !Skills.unlocked('fengxi') },
  { room: 'nebelwald', q: 'e_nebel', if: () => !Skills.unlocked('wandel') },
];

const Quests = {
  toast: null, boardOpen: false,

  get data() {
    const S = Save.data;
    if (!S) return { act: {}, done: {}, track: null };
    if (!S.quests) S.quests = { act: {}, done: {}, track: null };
    return S.quests;
  },
  active(id) { return !!this.data.act[id]; },
  done(id) { return (this.data.done[id] || 0) > 0; },
  // schon einmal angefangen oder erledigt (Questlines und Ereignisse gibt es nur einmal)
  known(id) { return this.active(id) || this.done(id); },
  list() { return Object.keys(this.data.act).filter(id => QUESTS[id]).map(id => QUESTS[id]); },
  goal(id) { const s = this.data.act[id]; return s && QUESTS[id].goals[s.g]; },

  start(id, silent) {
    const Q = QUESTS[id], D = this.data;
    if (!Q || D.act[id]) return false;
    D.act[id] = { g: 0, n: 0 };
    if (!D.track || !D.act[D.track]) D.track = id;
    if (Q.from !== 'board') D.track = id;            // Geschichten haben Vorrang
    if (!silent) {
      if (Q.intro) Story.talk(...Q.intro.map(([w, t]) => [w || G.player.look.name, t]));
      this.say('NEUE QUEST', Q.name, Q);
    }
    this.check(id);
    Save.write();
    return true;
  },
  abandon(id) {
    const D = this.data;
    if (!D.act[id] || QUESTS[id].from !== 'board') return;
    delete D.act[id];
    if (D.track === id) D.track = Object.keys(D.act)[0] || null;
    Save.write();
  },
  // Ziele, die schon erfüllt sind, überspringen (z. B. Boss längst besiegt, man steht schon am Ort)
  check(id) {
    const s = this.data.act[id];
    if (!s) return;
    for (;;) {
      const g = QUESTS[id].goals[s.g];
      if (!g) return;
      const ok = (g.t === 'boss' || g.t === 'relic') ? Skills.unlocked(g.id)
        : g.t === 'visit' ? Explore.active && Explore.roomId === g.room : false;
      if (!ok) return;
      this.advance(id, true);
      if (!this.data.act[id]) return;
    }
  },
  advance(id, quiet) {
    const s = this.data.act[id], Q = QUESTS[id];
    s.g++; s.n = 0;
    if (s.g >= Q.goals.length) { this.complete(id); return; }
    if (!quiet) this.say(Q.name.toUpperCase(), this.goalText(Q.goals[s.g], 0), Q, true);
    this.check(id);
  },
  complete(id) {
    const Q = QUESTS[id], D = this.data;
    delete D.act[id];
    D.done[id] = (D.done[id] || 0) + 1;
    if (Q.outro) Story.talk(...Q.outro.map(([w, t]) => [w || G.player.look.name, t]));
    const got = this.reward(Q.reward || {});
    G.msg = { text: 'QUEST ERFÜLLT', sub: (Q.name + (got.length ? ' · ' + got.join(' · ') : '')).toUpperCase(), t: 200 };
    FX.burst(G.player.x, G.player.y - 24, ['#ffd36b', '#ffffff', '#7fd6c8'], 34, 2.6, 2, 40, -0.02);
    if (D.track === id) D.track = null;
    if (Q.next) this.start(Q.next);
    if (!D.track || !D.act[D.track]) D.track = Object.keys(D.act)[0] || null;
    Save.write();
  },
  reward(R) {
    const out = [], P = G.player;
    if (R.xp) { Skills.gainXP(R.xp); out.push('+' + R.xp + ' EP'); }
    if (R.mon) { Traits.addMon(R.mon); out.push('+' + R.mon + ' MON'); }
    if (R.it) { const it = Items.give(R.it, true); if (it) out.push(it.name); }
    if (R.pts) { Skills.data.bonus += R.pts; Skills.save && Skills.save(); out.push('+' + R.pts + ' SKILLPUNKT' + (R.pts > 1 ? 'E' : '')); }
    if (R.hp) {
      const W = Explore.world(); W.bonusHp = (W.bonusHp || 0) + R.hp;
      P.maxHp += R.hp; P.hp = P.maxHp; out.push('+' + R.hp + ' LEBEN');
    }
    if (R.w) { const w = R.w.find(x => !Save.has('weapons', x)); if (w) { Save.unlock('weapons', w); out.push(byId(WEAPONS, w).name); } }
    if (R.a) { const a = R.a.find(x => !Save.has('armors', x)); if (a) { Save.unlock('armors', a); out.push(byId(ARMORS, a).name); } }
    if (R.fn) R.fn(out);                               // besondere Belohnung (z. B. Purzelbaumwolke)
    return out;
  },
  rewardText(R) {
    const out = [];
    if (R.xp) out.push(R.xp + ' EP');
    if (R.mon) out.push(R.mon + ' Mon');
    if (R.pts) out.push(R.pts + ' Skillpunkt' + (R.pts > 1 ? 'e' : ''));
    if (R.hp) out.push('+' + R.hp + ' max. Leben');
    if (R.w) out.push('eine Waffe');
    if (R.a) out.push('eine Rüstung');
    if (R.it) { const g = gearOf(R.it); if (g) out.push(g.it.name); }
    if (R.label) out.push(R.label);
    return out.join(' · ');
  },

  // ---------- Ereignisse aus dem Spiel ----------
  on(type, info = {}) {
    if (!Save.data || !Explore.active) return;
    for (const id of Object.keys(this.data.act)) {
      const Q = QUESTS[id], s = this.data.act[id], g = Q && Q.goals[s.g];
      if (!g || g.t !== type) continue;
      if (g.room && g.room !== (info.room || Explore.roomId)) continue;
      if (type === 'kill' && g.kind && g.kind !== info.kind) continue;
      if ((type === 'boss' || type === 'relic') && g.id !== info.id) continue;
      if (type === 'talk' && g.npc !== info.npc) continue;
      if (type === 'combo') { if (info.n >= g.n) this.advance(id); else if (info.n > s.n) s.n = info.n; continue; }
      if (g.n) {
        s.n++;
        if (s.n >= g.n) this.advance(id);
        else this.say(Q.name.toUpperCase(), this.goalText(g, s.n), Q, true);
      } else this.advance(id);
    }
  },
  // Gebiet geladen
  enter(room, fresh) {
    if (!Save.data) return;
    this.on('visit', { room });
    if (fresh) this.on('explore', { room });
    for (const tr of QUEST_TRIGGERS) if (tr.room === room && !this.known(tr.q) && (!tr.if || tr.if())) this.start(tr.q);
  },
  // Gespräch: true, wenn eine Quest das Gespräch übernommen hat
  talkTo(npc) {
    const D = this.data;
    for (const id of Object.keys(D.act)) {
      const g = this.goal(id);
      if (g && g.t === 'talk' && g.npc === npc) { this.on('talk', { npc }); return true; }
    }
    if (npc !== 'hana') return false;
    // Hana: nächsten Teil anbieten oder an den laufenden erinnern
    const cur = Object.keys(D.act).find(id => QUESTS[id].line === 'hana');
    if (cur) { Story.talk([HANA, 'Wie läuft es? ' + QUESTS[cur].desc]); return true; }
    const nx = ['hana1', 'hana2', 'hana3', 'hana4', 'hana5'].find(id => !this.done(id));
    if (nx) this.start(nx);
    else Story.talk([HANA, 'Meine Karte ist fertig, dank dir. Ich bleibe noch ein wenig in Kirihara, es gefällt mir hier.']);
    return true;
  },
  hanaHas() {          // ! über Hana: sie hat etwas Neues oder wartet auf dich
    const D = this.data;
    if (Object.keys(D.act).some(id => { const g = this.goal(id); return g && g.t === 'talk' && g.npc === 'hana'; })) return '?';
    if (!Object.keys(D.act).some(id => QUESTS[id].line === 'hana') && ['hana1', 'hana2', 'hana3', 'hana4', 'hana5'].some(id => !this.done(id))) return '!';
    return '';
  },
  elderWaits() { return Object.keys(this.data.act).some(id => { const g = this.goal(id); return g && g.t === 'talk' && g.npc === 'elder'; }); },

  // ---------- Questbrett ----------
  boardList() { return Object.values(QUESTS).filter(Q => Q.from === 'board' && !this.active(Q.id) && (Q.rep || !this.done(Q.id))); },
  boardCount() { return this.list().filter(Q => Q.from === 'board').length; },

  // ---------- Texte ----------
  goalText(g, n) {
    const room = id => ROOMS[id] ? ROOMS[id].name : id;
    const KN = { kappa: 'Kappas', gaki: 'Gaki', oni: 'Oni', raiju: 'Raiju', onibi: 'Irrlichter', gozu: 'Gozu', mezu: 'Mezu', tianbing: 'Himmelssoldaten', affe: 'Affen', affenkrieger: 'Affenkrieger' };
    const cnt = g.n ? ' ' + Math.min(n || 0, g.n) + '/' + g.n : '';
    if (g.text) return g.text + cnt;                 // eigene Ziele (z. B. Affenberg) bringen ihren Text mit
    switch (g.t) {
      case 'kill': return 'Besiege ' + (g.kind ? KN[g.kind] || g.kind : 'Gegner') + (g.room ? ' in ' + room(g.room) : '') + cnt;
      case 'visit': return 'Geh nach ' + room(g.room);
      case 'rest': return 'Raste am Schrein: ' + room(g.room);
      case 'explore': return 'Entdecke neue Orte' + cnt;
      case 'chest': return 'Öffne neue Truhen' + cnt;
      case 'combo': return 'Trefferkette ' + g.n + ' (Rekord ' + (n || 0) + ')';
      case 'boss': return 'Besiege ' + ({ fengxi: 'Fengxi im Maulbeerhain' }[g.id] || g.id);
      case 'relic': return 'Finde die Affenstatue';
      case 'talk': return 'Sprich mit ' + (NPC_NAMES[g.npc] || g.npc) + (g.npc === 'hana' || g.npc === 'elder' ? ' in Kirihara' : '');
    }
    return '';
  },
  say(text, sub, Q, small) {
    this.toast = { text, sub, col: Q && Q.line ? QUEST_LINES[Q.line].col : '#ffd36b', t: small ? 140 : 200 };
  },

  // ---------- Anzeige im Spiel (oben rechts) ----------
  drawHUD(ctx) {
    if (!Explore.active || !Save.data || G.mode === 'title') return;
    const D = this.data, combo = Combo.count > 1;
    let y = combo ? 74 : 8;
    if (this.toast) {
      const T = this.toast; T.t--;
      ctx.globalAlpha = Math.min(1, T.t / 20);
      pixelText(ctx, T.text, VW - 8, y, T.col, 'right');
      for (const l of wrap(asc(T.sub || ''), 30)) { y += 10; pixelText(ctx, l, VW - 8, y, '#f3e9dc', 'right'); }
      ctx.globalAlpha = 1;
      if (T.t <= 0) this.toast = null;
      return;
    }
    const id = D.track && D.act[D.track] ? D.track : null;
    if (!id || !G.settings.hints || Story.talking) return;
    const Q = QUESTS[id], s = D.act[id], g = Q.goals[s.g];
    ctx.globalAlpha = 0.85;
    pixelText(ctx, Q.name.toUpperCase(), VW - 8, y, Q.line ? QUEST_LINES[Q.line].col : '#ffd36b', 'right');
    for (const l of wrap(asc(this.goalText(g, s.n)), 30)) { y += 10; pixelText(ctx, l, VW - 8, y, '#c7b6c9', 'right'); }
    ctx.globalAlpha = 1;
  },
};

// ---------- Questbrett und Hana in Kirihara ----------
function drawQuestBoard(ctx, x, gy, t, glow) {
  vbox(ctx, x - 19, gy - 34, 3, 34, '#5a3424', 1);
  vbox(ctx, x + 16, gy - 34, 3, 34, '#5a3424', 1);
  vbox(ctx, x - 22, gy - 40, 44, 5, '#3a2418', 2);          // Dach
  vbox(ctx, x - 17, gy - 34, 34, 22, '#8a6a44', 2);         // Brett
  const notes = [[-14, -32, '#f3e9dc'], [-3, -31, '#e8d8b0'], [7, -32, '#f3e9dc'], [-10, -22, '#e8d8b0'], [3, -21, '#f3e9dc']];
  for (const [nx, ny, c] of notes) { ctx.fillStyle = c; ctx.fillRect(x + nx, gy + ny, 8, 9); ctx.fillStyle = '#7a6a52'; ctx.fillRect(x + nx + 2, gy + ny + 3, 4, 1); ctx.fillRect(x + nx + 2, gy + ny + 5, 3, 1); ctx.fillStyle = '#c8372d'; ctx.fillRect(x + nx + 3, gy + ny, 2, 1); }
  if (glow) pixelText(ctx, '!', x, gy - 54 - ((t >> 4) % 2) * 2, '#ffd36b', 'center', 16);
}

Object.assign(UI, {
  openBoard() {
    G.mode = 'menu';
    this.show('pause board', () => this.renderBoard(), () => this.resume());
  },
  renderBoard() {
    const b = this.box; b.innerHTML = '';
    const head = this.el('div', 'mhead'); head.append(this.el('h2', 'btitle', 'Questbrett von Kirihara')); b.append(head);
    const n = Quests.boardCount();
    b.append(this.el('p', 'note bnote', `Aushänge der Dorfbewohner. Du kannst ${BOARD_MAX} Aufträge vom Brett gleichzeitig annehmen (gerade: ${n}).`));
    const grid = this.el('div', 'qboard');
    const list = Quests.boardList();
    if (!list.length) grid.append(this.el('p', 'note', 'Im Moment hängt hier nichts Neues.'));
    for (const Q of list) {
      const c = this.panel(Q.name, 'qcard');
      c.append(this.el('p', 'qdesc', Q.desc));
      c.append(this.el('p', 'qrew', 'Belohnung: ' + Quests.rewardText(Q.reward)));
      if (Q.rep && Quests.done(Q.id)) c.append(this.el('p', 'note', 'Schon ' + Quests.data.done[Q.id] + '× erledigt'));
      const bt = this.btn('Annehmen', () => { Quests.start(Q.id); this.renderBoard(); }, 'btn');
      if (n >= BOARD_MAX) { bt.disabled = true; bt.title = 'Du hast schon ' + BOARD_MAX + ' Aufträge vom Brett'; }
      c.append(bt); grid.append(c);
    }
    b.append(grid);
    const nav = this.el('div', 'row'); nav.append(this.btn('Zurück ins Spiel', () => this.resume(), 'btn big')); b.append(nav);
    b.append(this.el('p', 'foot', 'Esc: zurück zum Spiel · Laufende Aufträge findest du im Menü unter Quests'));
    const f = b.querySelector('button:not([disabled])'); if (f) f.focus();
  },

  // ---------- Tab: Quests ----------
  questTab(body) {
    const D = Quests.data, act = Quests.list();
    const cols = this.el('div', 'qcols');
    const left = this.panel('Aktiv (' + act.length + ')', 'qcol');
    if (!act.length) left.append(this.el('p', 'note', 'Keine laufenden Quests. Schau am Questbrett in Kirihara vorbei oder sprich mit Leuten.'));
    const order = Q => (Q.id === D.track ? 0 : 1) + (Q.from === 'board' ? 2 : 0);
    for (const Q of act.sort((a, b) => order(a) - order(b))) {
      const s = D.act[Q.id], card = this.el('div', 'qcard' + (Q.id === D.track ? ' tracked' : ''));
      if (Q.line) card.style.setProperty('--qc', QUEST_LINES[Q.line].col);
      const kind = Q.line ? QUEST_LINES[Q.line].name + ' · Teil ' + Q.part + '/' + Q.total : { board: 'Questbrett', event: 'Ereignis', npc: 'Auftrag' }[Q.from];
      card.append(this.el('span', 'qkind', kind));
      card.append(this.el('b', 'qname', Q.name));
      card.append(this.el('p', 'qdesc', Q.desc));
      const ul = this.el('ul', 'qgoals');
      Q.goals.forEach((g, i) => {
        const li = this.el('li', i < s.g ? 'ok' : i === s.g ? 'cur' : 'later', i <= s.g ? Quests.goalText(g, i === s.g ? s.n : g.n) : '???');
        ul.append(li);
      });
      card.append(ul);
      card.append(this.el('p', 'qrew', 'Belohnung: ' + Quests.rewardText(Q.reward)));
      const row = this.el('div', 'row');
      if (Q.id !== D.track) row.append(this.btn('Verfolgen', () => { D.track = Q.id; Save.write(); this.renderPause(); }));
      else row.append(this.el('span', 'qtrk', '◆ wird verfolgt'));
      if (Q.from === 'board') row.append(this.btn('Aufgeben', () => { Quests.abandon(Q.id); this.renderPause(); }, 'btn ghost'));
      card.append(row);
      left.append(card);
    }
    const right = this.panel('Erledigt', 'qcol');
    const done = Object.keys(D.done).filter(id => QUESTS[id]);
    if (!done.length) right.append(this.el('p', 'note', 'Noch nichts erledigt.'));
    const lines = {};
    for (const id of done) { const Q = QUESTS[id]; (lines[Q.line ? QUEST_LINES[Q.line].name : Q.from === 'board' ? 'Questbrett' : 'Ereignisse'] ||= []).push(Q); }
    for (const [name, qs] of Object.entries(lines)) {
      right.append(this.el('h4', null, name));
      const ul = this.el('ul', 'qdone');
      for (const Q of qs) ul.append(this.el('li', null, '✓ ' + Q.name + (D.done[Q.id] > 1 ? ' (' + D.done[Q.id] + '×)' : '')));
      right.append(ul);
    }
    const tip = this.panel('Woher kommen Quests?', 'qcol qtip');
    tip.append(this.el('p', 'note', 'Questbrett: in Kirihara, freie Aufträge, bis zu 3 gleichzeitig. Personen: Leute mit einem ! über dem Kopf. Ereignisse: manche Orte erzählen ihre eigene Geschichte, sobald du sie betrittst. Längere Questlines haben mehrere Teile.'));
    right.append(tip);
    cols.append(left, right);
    body.append(cols);
  },
});
