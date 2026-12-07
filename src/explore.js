'use strict';
// ============================================================
//  Erkunden: Raumwechsel, Schreine, Truhen, Gefahren, Karte
//  Läuft nach dem Tutorial. Kirihara ist der Mittelpunkt der Welt:
//  links geht es in den Bambushain (und tief hinab nach Yomi),
//  rechts über den Bergpfad hinauf bis in den Himmel.
// ============================================================

const ENEMY_MAKERS = {
  kappa: (x, y) => new Kappa(x, y), gaki: (x, y) => new Gaki(x, y), oni: (x, y) => new Oni(x, y),
  tianbing: (x, y) => new Tianbing(x, y), raiju: (x, y) => new Raiju(x, y), onibi: (x, y) => new Onibi(x, y),
  gozu: (x, y) => new Gozu(x, y, false), mezu: (x, y) => new Gozu(x, y, true),
};
const OPPOSITE = { L: 'R', R: 'L', U: 'D', D: 'U' };
// Siegel-Schlüssel vor Himmel und Unterwelt
const KEYS = {
  laterne: { name: 'Totenlaterne', sub: 'DAS SIEGEL NACH YOMI KANN GEBROCHEN WERDEN', col: '#7af0ff' },
  feder: { name: 'Himmelsfeder', sub: 'DAS WOLKENSIEGEL ÜBER DEM GIPFEL ÖFFNET SICH', col: '#ffd36b' },
};
// Wiederkehr besiegter Gegner in Spielzeit-Frames (60 = 1 s). Läuft weiter, egal wie oft man den Raum wechselt.
const RESPAWN = { kill: 60 * 60 * 5, wander: 60 * 45 };
const VILLAGE_LOOK_ELDER = { skin: '#d9a477', hair: '#e8e0d0', outfit: '#3a2f4f', accent: '#c9a24a' };

const Explore = {
  active: false, roomId: null, fade: 0, lastSafe: null, entry: null, restT: 0, hintMap: false,
  hooks: [],              // Erweiterungen (z. B. Affenberg): { load(id), update(R, near, press), draw(ctx, R), hud(ctx) }

  world() {
    const S = Save.data;
    if (!S.world) S.world = { room: START_ROOM, shrine: START_ROOM, seen: [START_ROOM], chests: [], realms: ['mensch'] };
    const W = S.world;
    if (!W.keys) W.keys = [];
    if (!W.dead) W.dead = {};
    if (!W.time) W.time = 0;
    return W;
  },

  // Nach dem Tutorial (Abschnitt 10): Welt öffnen. fresh = direkt geladen (Weiterspielen)
  begin(fresh) {
    this.active = true;
    const W = this.world();
    G.onDeath = () => this.respawn();
    // stand man zuletzt in einem jetzt verschlossenen Reich: zurück nach Kirihara
    if (ROOMS[W.shrine] && !this.realmOpen(ROOMS[W.shrine].realm)) W.shrine = START_ROOM;
    if (ROOMS[W.room] && !this.realmOpen(ROOMS[W.room].realm)) W.room = W.shrine;
    if (fresh && W.shrine !== START_ROOM) { this.toShrine(); return; }
    this.roomId = START_ROOM; W.room = START_ROOM;
    ROOMS.kirihara.legacy && Object.assign(LEVEL, { room: ROOMS.kirihara, roomId: START_ROOM, grid: null, h: VH, lockL: -30, lockR: LEVEL.w + 30 });
    if (fresh) this.populateKirihara();
    this.entry = { x: G.player.x, y: G.player.y }; this.lastSafe = null;
    if (!W.introDone) {
      W.introDone = true; Save.write();
      Story.talk([ELDER, 'Die Welt steht dir offen. Im Westen liegt der Bambushain. Tief darunter beginnt Yomi, das Reich der Toten, doch der Weg ist versiegelt.'],
        [ELDER, 'Im Osten führt der Bergpfad zum Gipfel. Darüber liegt der Himmel, hinter einem Wolkensiegel. Sprich mit mir, wenn du nicht weiterweißt.'],
        [ELDER, 'Ruh dich an Schreinen aus. Dort heilst du dich, und dort wachst du wieder auf, wenn du fällst.']);
      Story.setHint('{map}: Karte. Geh nach links oder rechts aus dem Dorf hinaus!', 600);
    }
  },
  stop() { this.active = false; this.roomId = null; },
  // Himmel und Unterwelt sind vorerst verschlossen (Admin kann sie öffnen)
  realmOpen(r) { return r === 'mensch' || !!(Save.data && Save.data.world && (Save.data.world.open || []).includes(r)); },
  closedExit(ex) {
    const T = ROOMS[ex.to], R = LEVEL.room;
    return !!(T && R && T.realm !== R.realm && !this.realmOpen(T.realm));
  },
  hasKey(k) { return !!Save.data && !!Save.data.world && (Save.data.world.keys || []).includes(k); },
  // Gegner besiegt oder durch einen Durchgang verschwunden: kommt erst nach Ablauf der Zeit wieder
  gone(e, t) { if (!this.active || !e.spawnKey) return; const W = this.world(); W.dead[e.spawnKey] = W.time + t; },

  populateKirihara() {
    const S = Story;
    S.npcs = [];
    S.npc(2320, 'wave', { look: VILLAGE_LOOK_ELDER, name: ELDER, facing: -1 });
    for (const x of [380, 820, 1240, 1900, 2190, 2350]) S.npc(x, 'idle', { facing: Math.random() < 0.5 ? -1 : 1 });
    S.npc(HANA_X, 'idle', { look: HANA_LOOK, name: HANA, facing: -1 });
    S.npc(SAGE_X, 'idle', { look: SAGE_LOOK, name: SAGE, facing: 1 });
    S.npc(MERCHANT_X, 'idle', { look: MERCHANT_LOOK, name: MERCHANT, facing: 1 });
    S.npc(SMITH_X, 'idle', { look: SMITH_LOOK, name: SMITH, facing: -1 });
    if (!G.enemies.some(e => e.dummy)) G.enemies.push(new Dummy(2440));
  },
  spawnEnemies() {
    const R = ROOMS[this.roomId];
    const W = this.world();
    G.enemies = []; this.boss = null;
    // Boss: kommt 5 Minuten Spielzeit nach seinem Sieg wieder (für Materialien und seltene Beute)
    if (R.boss === 'fengxi' && !(W.dead['boss:fengxi'] > W.time)) {
      this.boss = new FengxiBoss(R.bossPos[0] * TILE + 8, R.bossPos[1] * TILE); this.boss.facing = -1; this.boss.spawnKey = 'boss:fengxi';
      G.enemies.push(this.boss);
    }
    (R.ene || []).forEach(([kind, c, r], i) => {
      const key = this.roomId + ':' + i;
      if (W.dead[key] > W.time) return;          // noch nicht wieder da
      delete W.dead[key];
      const e = ENEMY_MAKERS[kind](c * TILE + 8, r * TILE);
      e.facing = -1; e.spawnKey = key;
      G.enemies.push(e);
    });
  },

  // ---------- Raumwechsel ----------
  leave(side) {
    const R = ROOMS[this.roomId];
    const P = G.player, all = R.exits.filter(e => e.s === side);
    // bei mehreren Durchgängen auf einer Seite den nächstgelegenen nehmen
    const pos = side === 'L' || side === 'R' ? Math.floor((P.y - 1) / TILE) : Math.floor(P.x / TILE);
    const dist = e => pos < e.a ? e.a - pos : pos > e.b ? pos - e.b : 0;
    const ex = all.sort((a, b) => dist(a) - dist(b))[0];
    if (ex) this.go(ex.to, this.roomId, OPPOSITE[side]);
  },
  go(id, src, side) {
    const W = this.world(), P = G.player, T = ROOMS[id];
    const ex = T.exits.find(e => e.s === side && e.to === src) || T.exits.find(e => e.s === side);
    this.load(id);
    if (P.held) { P.held.held = false; P.held = null; }
    if (P.state === 'hold' || P.state === 'slam') P.setState('move');
    if (T.legacy) { P.x = side === 'L' ? 6 : LEVEL.w - 6; P.y = LEVEL.ground; }
    else if (side === 'L') { P.x = 10; P.y = (ex.b + 1) * TILE; }
    else if (side === 'R') { P.x = LEVEL.w - 10; P.y = (ex.b + 1) * TILE; }
    else {
      P.x = (ex.a + ex.b + 1) / 2 * TILE;
      if (side === 'U') { P.y = P.h + 4; P.vy = Math.max(P.vy, 1); }
      else { P.y = LEVEL.h - 2; P.vy = -10.5; P.airJumps = P.stats.airJumps; P.airDash = 1; if (P.state !== 'move') P.setState('move'); }
    }
    this.entry = { x: P.x, y: side === 'D' ? LEVEL.h - 40 : P.y };
    this.snapCam();
    this.announce(T);
    W.room = id; Save.write();
  },
  load(id) {
    const W = this.world(), T = ROOMS[id];
    loadRoom(id);
    this.roomId = id; this.lastSafe = null; this.fade = 1;
    G.effects = []; FX.parts = [];
    Story.npcs = [];
    this.spawnEnemies();
    if (T.legacy) this.populateKirihara();
    for (const h of this.hooks) if (h.load) h.load(id);
    const fresh = !W.seen.includes(id);
    if (fresh) { W.seen.push(id); Skills.gainXP(XP_ROOM); }   // neuer Ort: Erfahrung
    Quests.enter(id, fresh);
  },
  announce(T) {
    const W = this.world();
    if (!W.realms.includes(T.realm)) {
      W.realms.push(T.realm);
      const RL = REALMS[T.realm];
      G.msg = { text: RL.name.toUpperCase(), sub: RL.sub, t: 220 };
    } else G.msg = { text: T.name.toUpperCase(), t: 90 };
  },
  snapCam() {
    const P = G.player;
    G.cam.x = clamp(P.x - VW / 2, 0, Math.max(0, LEVEL.w - VW));
    G.cam.y = LEVEL.grid ? clamp(P.y - 130, 0, Math.max(0, LEVEL.h - VH)) : 0;
  },
  shrinePos(id) {
    const T = ROOMS[id];
    if (T.legacy) return { x: T.shrineX, y: LEVELS[T.legacy].ground };
    return { x: T.shrine[0] * TILE + 8, y: T.shrine[1] * TILE };
  },
  // Am letzten Schrein aufwachen
  toShrine() {
    const W = this.world(), P = G.player;
    this.load(W.shrine);
    const s = this.shrinePos(W.shrine);
    G.spawnX = s.x; P.reset(); P.x = s.x - 14; P.y = s.y; P.facing = 1;
    this.entry = { x: P.x, y: P.y };
    W.room = W.shrine;
    this.snapCam();
  },
  respawn() {
    this.toShrine(); Traits.reviveReady = true;
    Combo.reset();
    G.msg = { text: 'WIEDERERWACHT', sub: 'AM SCHREIN: ' + ROOMS[this.roomId].name.toUpperCase(), t: 120 };
  },

  // ---------- jeden Frame ----------
  update() {
    if (!this.active || G.mode !== 'play') return;
    const P = G.player, L = LEVEL, W = this.world();
    if (this.fade > 0) this.fade = Math.max(0, this.fade - 0.07);
    if (this.restT > 0) this.restT--;
    if (this.sealT > 0) this.sealT--;
    W.time++;
    if (Input.take('map')) { G.mode = 'map'; return; }
    if (P.state === 'dead') return;
    // Ausgänge
    if (L.grid) {
      if (P.x < -2) return this.leave('L');
      if (P.x > L.w + 2) return this.leave('R');
      if (P.y - P.h < -2) return this.leave('U');
      if (P.y - P.h > L.h) return this.leave('D');
    } else if (L.room) {
      if (P.x < -10) return this.leave('L');
      if (P.x > L.w + 10) return this.leave('R');
    }
    // Gefahren: Schaden, zurück auf sicheren Boden
    if (L.grid) {
      const T = themeOf(), bouncy = T.haz === 'spikes' || T.haz === 'thorns';
      if (touchesHazard(P) && bouncy && (this.hazHits || 0) < 3) {
        // Stacheln/Dornen: Schaden und Abprallen, kein Zurücksetzen (erst wenn man mehrfach hintereinander hineinfällt)
        if (P.state === 'dash') P.setState('move');
        if (P.inv <= 0) { P.hurt(14, 0, -2); this.hazHits = (this.hazHits || 0) + 1; }
        if (P.hp > 0) {
          const s = this.lastSafe || this.entry, dir = Math.sign(s.x - P.x) || -P.facing;
          P.y -= 2; P.vy = -6.2; P.vx = dir * 3.2; P.onGround = false; P.inv = Math.max(P.inv, 45);
          FX.burst(P.x, P.y - 6, ['#ffffff', '#d8d4e0'], 6, 1.6, 1, 12);
        }
      } else if (touchesHazard(P)) {
        if (P.state === 'dash') P.setState('move');
        P.inv = 0; this.hazHits = 0;
        P.hurt(14, 0, -2);
        if (P.hp > 0) {
          const s = this.lastSafe || this.entry;
          P.x = s.x; P.y = s.y; P.vx = 0; P.vy = 0; P.inv = 70;
          FX.burst(P.x, P.y - 20, ['#ffffff', '#c9b4ff'], 14, 2, 1, 20);
        }
      } else if (P.onGround && P.state === 'move' && P.x > 20 && P.x < L.w - 20) { this.lastSafe = { x: P.x, y: P.y }; this.hazHits = 0; }
      for (const e of G.enemies) {
        if (e.dead) continue;
        if (!e.dying && !e.fly && touchesHazard(e)) { e.hp = 0; e.dying = true; e.hitstun = 1; }
        // durch einen Durchgang hinausgelaufen: weg, kommt später wieder
        if (!e.held && (e.x < -6 || e.x > L.w + 6 || e.y - e.h > L.h + 2 || e.y < -2)) { e.dead = true; this.gone(e, RESPAWN.wander); }
      }
      // Versiegelte Durchgänge melden sich
      for (const ex of L.room.exits) {
        const closed = this.closedExit(ex);
        if ((!closed && (!ex.need || this.hasKey(ex.need))) || this.sealT > 0) continue;
        const r = this.exitRect(ex);
        if (P.x > r.x - 14 && P.x < r.x + r.w + 14 && P.y > r.y - 6 && P.y - P.h < r.y + r.h + 6) {
          this.sealT = 300;
          G.msg = closed ? { text: 'NOCH VERSCHLOSSEN', sub: REALMS[ROOMS[ex.to].realm].name.toUpperCase() + ' IST NOCH NICHT ZUGÄNGLICH', t: 150 }
            : { text: 'VERSIEGELT', sub: 'DU BRAUCHST: ' + KEYS[ex.need].name.toUpperCase(), t: 150 };
        }
      }
    }
    // Schrein und Truhen
    const R = L.room;
    if (!R) return;
    const near = (x, y, r = 22) => Math.abs(P.x - x) < r && Math.abs(P.y - y) < 26;
    const press = () => P.onGround && P.state === 'move' && !Story.talking && Input.take('interact');
    if (R.shrine || R.shrineX) {
      const s = this.shrinePos(this.roomId);
      if (near(s.x, s.y, 26) && press()) this.rest();
    }
    (R.chests || []).forEach((ch, i) => {
      const key = this.roomId + ':' + i;
      if (W.chests.includes(key)) return;
      if (!(near(ch[0] * TILE + 8, ch[1] * TILE) && press())) return;
      if (ch[2].guard && G.enemies.some(e => !e.dead && !e.dummy)) { G.msg = { text: 'BEWACHT', sub: 'BESIEGE ZUERST ALLE GEGNER HIER', t: 120 }; return; }
      this.openChest(ch[2], key, ch[0] * TILE + 8, ch[1] * TILE);
    });
    for (const h of this.hooks) if (h.update) h.update(R, near, press);
    // Geheimnis: Relikt, das einen Skill-Tree lehrt
    if (R.relic && !Skills.unlocked(R.relic[2]) && near(R.relic[0] * TILE + 8, R.relic[1] * TILE) && press()) { Skills.discover(R.relic[2]); Quests.on('relic', { id: R.relic[2] }); }
    // Ältester gibt Rat
    if (R.legacy) {
      const el = Story.npcs.find(v => v.name === ELDER);
      if (el && Math.abs(P.x - el.x) < 30 && press()) { if (!Quests.talkTo('elder')) { if (!Quests.known('gozan1')) Quests.start('gozan1'); else this.elderTalk(); } }
      if (Math.abs(P.x - MERCHANT_X) < 30 && press()) UI.openShop('shop');
      if (Math.abs(P.x - SMITH_X) < 30 && press()) UI.openShop('smith');
      const hana = Story.npcs.find(v => v.name === HANA);
      if (hana && Math.abs(P.x - hana.x) < 30 && press()) { hana.facing = P.x < hana.x ? -1 : 1; Quests.talkTo('hana'); }
      if (Math.abs(P.x - BOARD_X) < 26 && press()) UI.openBoard();
      if (Math.abs(P.x - SAGE_X) < 30 && press()) UI.openSage();
    }
  },
  exitRect(ex) {
    const L = LEVEL, a = ex.a * TILE, b = (ex.b + 1) * TILE;
    if (ex.s === 'D') return { x: a, y: L.h - 8, w: b - a, h: 8 };
    if (ex.s === 'U') return { x: a, y: 0, w: b - a, h: 8 };
    if (ex.s === 'L') return { x: 0, y: a, w: 8, h: b - a };
    return { x: L.w - 8, y: a, w: 8, h: b - a };
  },
  rest() {
    const P = G.player, W = this.world();
    P.hp = P.maxHp; P.ki = KI_MAX;
    W.shrine = this.roomId; W.room = this.roomId; Save.write();
    this.restT = 90; Traits.reviveReady = true;
    G.msg = { text: 'GERASTET', sub: 'LEBEN UND KI VOLL · SPIEL GESPEICHERT', t: 120 };
    Quests.on('rest', { room: this.roomId });
    FX.burst(P.x, P.y - 20, ['#ffd36b', '#ffffff', '#8ff3ff'], 26, 2.2, 2, 34, -0.02);
  },
  openChest(item, key, x, y) {
    const W = this.world(), P = G.player;
    W.chests.push(key); Skills.gainXP(XP_CHEST); Quests.on('chest');
    Traits.addMon(30 + Math.floor(Math.random() * 30) + Traits.get('chestMon'), x, y - 10);
    let text = '', sub = 'IM PAUSENMENÜ AUSRÜSTEN';
    if (item.key) {
      if (!W.keys.includes(item.key)) W.keys.push(item.key);
      text = KEYS[item.key].name; sub = KEYS[item.key].sub;
    } else if (item.w) {
      const list = Array.isArray(item.w) ? item.w : [item.w];
      const id = list.find(w => !Save.has('weapons', w));
      if (id) { Save.unlock('weapons', id); text = byId(WEAPONS, id).name; }
    } else if (item.it) {
      const got = Items.give(item.it, true), g = gearOf(item.it);
      if (got) { text = got.name; sub = { weapons: 'WAFFE', armors: 'RÜSTUNG', talismans: 'TALISMAN', relics: 'RELIKT' }[g.kind] + ' · IM MENÜ UNTER CHARAKTER AUSRÜSTEN'; }
    } else if (item.a) {
      if (!Save.has('armors', item.a)) { Save.unlock('armors', item.a); text = byId(ARMORS, item.a).name; }
    } else if (item.t) {
      if (!Save.has('traits', item.t)) { Save.unlock('traits', item.t); const T = TRAITS.find(t => t.id === item.t); text = T.name; sub = 'LEGENDÄRES TRAIT · IM MENÜ UNTER CHARAKTER ANLEGEN'; }
    }
    else if (item.hp) {
      W.bonusHp = (W.bonusHp || 0) + item.hp;
      P.maxHp += item.hp; P.hp = P.maxHp;
      text = item.n || 'Lebensperle'; sub = '+' + item.hp + ' MAXIMALES LEBEN';
    }
    if (!text) { text = 'Heilkraut'; sub = 'LEBEN UND KI VOLL'; P.hp = P.maxHp; P.ki = KI_MAX; }
    Save.write();
    G.msg = { text: text.toUpperCase(), sub, t: 180 };
    G.shake = Math.max(G.shake, 3);
    FX.burst(x, y - 10, ['#ffd36b', '#ffffff', '#f2c14e'], 30, 2.6, 2, 36, 0.05);
  },
  elderTalk() {
    const W = this.world(), lines = [];
    if (!this.realmOpen('himmel') && !this.realmOpen('unterwelt')) lines.push([ELDER, 'Yomi unter der Erde und der Himmel über den Wolken sind verschlossen. Nicht einmal die Götter kommen dort gerade hindurch. Kümmere dich erst um unsere Welt.']);
    else if (this.realmOpen('unterwelt') && !W.realms.includes('unterwelt')) lines.push(this.hasKey('laterne')
      ? [ELDER, 'Die Totenlaterne! Tief in der Höhle unter dem Bambushain liegt das Siegel nach Yomi. Jetzt kannst du hindurch.']
      : [ELDER, 'Der Weg nach Yomi ist versiegelt. Nur wer die Totenlaterne trägt, kommt hindurch. Die Füchse im Fuchswald, weit im Westen, sollen sie hüten.']);
    if (this.realmOpen('himmel') && !W.realms.includes('himmel')) lines.push(this.hasKey('feder')
      ? [ELDER, 'Mit der Himmelsfeder öffnet sich das Wolkensiegel über dem Gipfel des Kunlun.']
      : [ELDER, 'Über dem Gipfel liegt ein Wolkensiegel. Die Himmelsfeder soll an der Küste von Ise liegen, weit im Osten hinter den Reisterrassen.']);
    if (!lines.length) lines.push([ELDER, 'Du warst im Himmel und in der Unterwelt? Dann bist du weiter gereist als jeder vor dir.']);
    const left = Object.keys(ROOMS).filter(id => this.realmOpen(ROOMS[id].realm)).reduce((n, id) => n + (ROOMS[id].chests || []).filter((c, i) => !W.chests.includes(id + ':' + i)).length, 0);
    if (left) lines.push([ELDER, `Es heißt, noch ${left} Schätze liegen verborgen in unserer Welt.`]);
    Story.talk(...lines);
  },

  // ---------- Zeichnen in der Welt ----------
  drawWorld(ctx) {
    if (!this.active) return;
    const R = LEVEL.room, W = this.world(), P = G.player;
    if (!R) return;
    const t = G.frame;
    if (R.shrine) {
      const s = this.shrinePos(this.roomId);
      drawHokora(ctx, s.x, s.y, t, W.shrine === this.roomId);
    }
    if (R.shrine || R.shrineX) {
      const s = this.shrinePos(this.roomId);
      if (Math.abs(P.x - s.x) < 26 && Math.abs(P.y - s.y) < 26) pixelText(ctx, Story.fmt('{interact} RASTEN'), s.x, s.y - 58 - ((t >> 4) % 2), '#ffd36b', 'center');
    }
    (R.chests || []).forEach((ch, i) => {
      const x = ch[0] * TILE + 8, y = ch[1] * TILE, open = W.chests.includes(this.roomId + ':' + i);
      drawChest(ctx, x, y, open, t, ch[2].key ? KEYS[ch[2].key].col : null);
      if (!open && Math.abs(P.x - x) < 22 && Math.abs(P.y - y) < 26) pixelText(ctx, Story.fmt('{interact} ÖFFNEN'), x, y - 30 - ((t >> 4) % 2), '#ffd36b', 'center');
    });
    if (R.relic) {
      const x = R.relic[0] * TILE + 8, y = R.relic[1] * TILE, on = !Skills.unlocked(R.relic[2]);
      drawRelic(ctx, x, y, t, on);
      if (on && Math.abs(P.x - x) < 22 && Math.abs(P.y - y) < 26) pixelText(ctx, Story.fmt('{interact} BERÜHREN'), x, y - 44 - ((t >> 4) % 2), '#ffd36b', 'center');
    }
    if (R.legacy) {
      const el = Story.npcs.find(v => v.name === ELDER);
      if (el && Math.abs(P.x - el.x) < 30 && !Story.talking) pixelText(ctx, Story.fmt('{interact} REDEN'), el.x, el.y - 56, '#f3e9dc', 'center');
      if (el && Quests.elderWaits()) pixelText(ctx, '?', el.x, el.y - 70 - ((t >> 4) % 2) * 2, '#c9b4ff', 'center', 16);
      const hana = Story.npcs.find(v => v.name === HANA), mark = Quests.hanaHas();
      if (hana && Math.abs(P.x - hana.x) < 30 && !Story.talking) pixelText(ctx, Story.fmt('{interact} REDEN'), hana.x, hana.y - 56, '#f3e9dc', 'center');
      else if (hana && mark) pixelText(ctx, mark, hana.x, hana.y - 62 - ((t >> 4) % 2) * 2, '#7fd6c8', 'center', 16);
      const gy = LEVEL.ground;
      drawStall(ctx, MERCHANT_X + 26, gy); drawAnvil(ctx, SMITH_X - 24, gy, t);
      for (const [nx, label, col] of [[MERCHANT_X, 'HANDELN', '#ffd36b'], [SMITH_X, 'SCHMIEDEN', '#ff9d5c']])
        if (Math.abs(P.x - nx) < 30 && !Story.talking) pixelText(ctx, Story.fmt('{interact} ' + label), nx, gy - 56, col, 'center');
      if (el && !Quests.known('gozan1') && Skills.data.level >= 1 && !(el && Math.abs(P.x - el.x) < 30)) pixelText(ctx, '!', el.x, el.y - 70 - ((t >> 4) % 2) * 2, '#ffd36b', 'center', 16);
      if (Math.abs(P.x - SAGE_X) < 30 && !Story.talking) pixelText(ctx, Story.fmt('{interact} KARTEN'), SAGE_X, gy - 56, '#c98aff', 'center');
      else drawSageMark(ctx, SAGE_X, gy, t);
      drawQuestBoard(ctx, BOARD_X, gy, t, Quests.boardCount() < BOARD_MAX && Quests.boardList().length > 0 && Math.abs(P.x - BOARD_X) >= 26);
      if (Math.abs(P.x - BOARD_X) < 26 && !Story.talking) pixelText(ctx, Story.fmt('{interact} LESEN'), BOARD_X, gy - 56 - ((t >> 4) % 2), '#ffd36b', 'center');
    }
    for (const ex of R.exits || []) {
      if (ex.a === undefined) continue;
      if (this.closedExit(ex)) drawSeal(ctx, this.exitRect(ex), '#8a7a9a', t);
      else if (ex.need && !this.hasKey(ex.need)) drawSeal(ctx, this.exitRect(ex), KEYS[ex.need].col, t);
    }
    drawHazardsLive(ctx);
    for (const h of this.hooks) if (h.draw) h.draw(ctx, R);
  },
  bossFight() { const b = this.boss; return !!(b && b.active && !b.dead && !b.dying); },
  drawHUD(ctx) {
    if (!this.active) return;
    if (this.boss && this.boss.active && !this.boss.dead) drawBossBar(ctx, this.boss, this.boss.title || 'FENGXI');
    for (const h of this.hooks) if (h.hud) h.hud(ctx);
    Quests.drawHUD(ctx); Items.drawHUD(ctx);
    if (this.fade > 0) { ctx.fillStyle = `rgba(0,0,0,${this.fade})`; ctx.fillRect(0, 0, VW, VH); }
    if (this.restT > 0) { ctx.fillStyle = `rgba(255,220,140,${this.restT / 90 * 0.25})`; ctx.fillRect(0, 0, VW, VH); }
  },

  // ---------- Karte ----------
  drawMap(ctx) {
    const W = this.world();
    ctx.fillStyle = 'rgba(10,6,18,0.92)'; ctx.fillRect(0, 0, VW, VH);
    pixelText(ctx, 'KARTE', VW / 2, 8, '#f2c14e', 'center');
    // Nur besuchte Orte. Die Karte zoomt so, dass alles Bekannte ins Bild passt.
    const seen = W.seen.filter(id => ROOMS[id]), known = new Set(seen);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const id of seen) { const m = ROOMS[id].map; x0 = Math.min(x0, m[0]); y0 = Math.min(y0, m[1]); x1 = Math.max(x1, m[0] + m[2]); y1 = Math.max(y1, m[1] + m[3]); }
    const sc = Math.min(1, 352 / ((x1 - x0) * 18), 148 / ((y1 - y0) * 14));
    const CW = 18 * sc, CH = 14 * sc;
    const ox = Math.round(VW / 2 - (x0 + x1) / 2 * CW), oy = Math.round(112 - (y0 + y1) / 2 * CH);
    // Verbindungen zwischen bekannten Orten
    const centre = id => { const m = ROOMS[id].map; return [ox + (m[0] + m[2] / 2) * CW, oy + (m[1] + m[3] / 2) * CH]; };
    ctx.fillStyle = '#4a3a5a';
    for (const id of seen) for (const e of ROOMS[id].exits) {
      if (!known.has(e.to)) continue;
      const [ax, ay] = centre(id), [bx, by] = centre(e.to);
      const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) | 0;
      for (let k = 0; k <= n; k += 3) ctx.fillRect(Math.round(ax + (bx - ax) * k / n), Math.round(ay + (by - ay) * k / n), 1, 1);
    }
    for (const id of seen) {
      const T = ROOMS[id], m = T.map, x = Math.round(ox + m[0] * CW), y = Math.round(oy + m[1] * CH), col = REALMS[T.realm].col;
      ctx.fillStyle = mixHex(col, -0.62); ctx.fillRect(x + 1, y + 1, m[2] * CW - 2, m[3] * CH - 2);
      ctx.fillStyle = mixHex(col, -0.2);
      ctx.fillRect(x + 1, y + 1, m[2] * CW - 2, 1); ctx.fillRect(x + 1, y + m[3] * CH - 2, m[2] * CW - 2, 1);
      ctx.fillRect(x + 1, y + 1, 1, m[3] * CH - 2); ctx.fillRect(x + m[2] * CW - 2, y + 1, 1, m[3] * CH - 2);
      if (T.shrine || T.shrineX) { ctx.fillStyle = W.shrine === id ? '#ffd36b' : '#a08a5a'; ctx.fillRect(x + 3, y + 3, 3, 3); }
      const left = (T.chests || []).some((c, i) => !W.chests.includes(id + ':' + i));
      if (left) { ctx.fillStyle = '#c9a24a'; ctx.fillRect(Math.round(x + m[2] * CW - 6), y + 3, 3, 2); }
    }
    // Spieler
    if (this.roomId) {
      const m = ROOMS[this.roomId].map, P = G.player;
      const px = ox + m[0] * CW + clamp(P.x / LEVEL.w, 0, 1) * m[2] * CW;
      const py = oy + m[1] * CH + clamp((P.y - 20) / (LEVEL.grid ? LEVEL.h : VH), 0, 1) * m[3] * CH;
      if ((G.frame >> 3) % 2) { ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(px) - 1, Math.round(py) - 1, 3, 3); }
      pixelText(ctx, ROOMS[this.roomId].name.toUpperCase(), VW / 2, 22, '#f3e9dc', 'center');
      pixelText(ctx, seen.length + ' ORTE ENTDECKT', VW - 8, 8, '#7a6a8a', 'right');
    }
    // Legende
    let lx = 14;
    for (const k of ['mensch', 'himmel', 'unterwelt']) {
      const on = W.realms.includes(k), RL = REALMS[k];
      ctx.fillStyle = on ? RL.col : '#3a2a4a'; ctx.fillRect(lx, VH - 14, 6, 6);
      pixelText(ctx, on ? RL.name.toUpperCase() : '???', lx + 9, VH - 15, on ? '#f3e9dc' : '#5a4a6a');
      lx += on ? 18 + asc(RL.name).length * 8 : 60;
    }
    pixelText(ctx, Story.fmt('{map} ZURÜCK'), VW - 8, VH - 15, '#7a6a8a', 'right');
  },
};

// Kleiner Wegschrein (Hokora) mit Laterne
function drawHokora(ctx, x, gy, t, active) {
  vbox(ctx, x - 12, gy - 6, 24, 6, '#6e6a66', 2);
  vbox(ctx, x - 9, gy - 24, 18, 18, '#7a4b33', 2);
  vbox(ctx, x - 13, gy - 28, 26, 4, '#2a1a22', 2);
  vbox(ctx, x - 9, gy - 32, 18, 4, '#2a1a22', 2);
  ctx.fillStyle = '#c8372d'; ctx.fillRect(x - 9, gy - 22, 18, 2);
  const glow = active ? 0.85 + Math.sin(t * 0.1) * 0.15 : 0.45;
  ctx.fillStyle = active ? '#ffd36b' : '#a08a5a'; ctx.fillRect(x - 3, gy - 18, 6, 8);
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = `rgba(255,200,110,${0.12 * glow})`;
  ctx.fillRect(x - 22, gy - 44, 44, 44); ctx.fillRect(x - 14, gy - 52, 28, 56);
  ctx.globalCompositeOperation = 'source-over';
  if (active && t % 24 === 0) FX.burst(x + (Math.random() - 0.5) * 16, gy - 30, ['#ffd36b'], 1, 0.4, 1, 40, -0.02);
}
// Siegel-Barriere über einem versperrten Durchgang
function drawSeal(ctx, r, col, t) {
  const a = 0.35 + Math.sin(t * 0.08) * 0.15, horiz = r.w > r.h;
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = col; ctx.globalAlpha = a;
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.globalAlpha = a * 0.5;
  if (horiz) ctx.fillRect(r.x, r.y - 6, r.w, r.h + 12); else ctx.fillRect(r.x - 6, r.y, r.w + 12, r.h);
  ctx.globalAlpha = 1;
  const n = Math.floor((horiz ? r.w : r.h) / 10);
  for (let k = 0; k < n; k++) {                         // Schriftzeichen des Siegels
    const px = horiz ? r.x + 4 + k * 10 : r.x + 1, py = horiz ? r.y + 1 : r.y + 4 + k * 10;
    ctx.fillStyle = (k + (t >> 4)) % 3 ? '#ffffff' : col;
    ctx.fillRect(px, py, 5, 1); ctx.fillRect(px + 2, py, 1, 5); ctx.fillRect(px, py + 3, 5, 1);
  }
  ctx.globalCompositeOperation = 'source-over';
}
// Steinaffe auf einem Sockel: leuchtet, solange sein Geheimnis noch nicht entdeckt ist
function drawRelic(ctx, x, gy, t, on) {
  if (on) { ctx.fillStyle = 'rgba(242,193,78,' + (0.12 + 0.06 * Math.sin(t * 0.06)) + ')'; ctx.fillRect(x - 16, gy - 40, 32, 40); }
  vbox(ctx, x - 9, gy - 6, 18, 6, '#5a5262', 2);
  vbox(ctx, x - 6, gy - 20, 12, 14, '#7a7282', 2);
  vbox(ctx, x - 5, gy - 29, 10, 9, '#7a7282', 2);
  vbox(ctx, x - 7, gy - 26, 2, 3, '#6a6272', 1); vbox(ctx, x + 5, gy - 26, 2, 3, '#6a6272', 1);
  vbox(ctx, x - 3, gy - 26, 6, 4, '#9a92a2', 0);
  ctx.fillStyle = on ? '#ffd36b' : '#3a3442'; ctx.fillRect(x - 2, gy - 26, 1, 1); ctx.fillRect(x + 1, gy - 26, 1, 1);
  vbox(ctx, x - 6, gy - 32, 12, 2, on ? '#f2c14e' : '#8a7a4a', 1);   // goldener Stirnreif
  if (on && (t >> 3) % 6 === 0) FX.burst(x, gy - 30, ['#ffd36b', '#ffffff'], 1, 0.6, 1, 16, -0.02);
}
function drawChest(ctx, x, gy, open, t, special) {
  if (open) {
    vbox(ctx, x - 9, gy - 10, 18, 10, '#5a3a24', 2);
    vbox(ctx, x - 9, gy - 16, 18, 4, '#6b4a2e', 1);
    return;
  }
  // Siegel-Truhe: dunkel, leuchtet in der Farbe des Schlüssels
  vbox(ctx, x - 9, gy - 11, 18, 11, special ? '#2a1a3a' : '#8a5a34', 2);
  vbox(ctx, x - 10, gy - 15, 20, 5, special ? '#3a2a4a' : '#a06a3a', 2);
  ctx.fillStyle = special || '#e8b43a'; ctx.fillRect(x - 10, gy - 11, 20, 1); ctx.fillRect(x - 1, gy - 12, 3, 4);
  ctx.globalCompositeOperation = 'lighter';
  if (special) { ctx.globalAlpha = 0.18 + Math.sin(t * 0.08) * 0.08; ctx.fillStyle = special; }
  else ctx.fillStyle = `rgba(255,210,120,${0.12 + Math.sin(t * 0.08) * 0.06})`;
  ctx.fillRect(x - 14, gy - 24, 28, 24);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}
