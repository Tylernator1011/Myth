'use strict';
// ============================================================
//  Tutorial: Das brennende Dorf Kirihara (danach frei im Dorf, Abschnitt 10)
//
//  Ablauf (jeder Abschnitt = ein "Beat"):
//   0 Aufwachen, Dorfbewohner fliehen          5 Uppercut + Luftkombo
//   1 Der Älteste erklärt                       6 Feuerwand: Dash
//   2 Springen + Doppelsprung                   7 Großer Oni: Packen, Werfen, Downslam
//   3 Das Fass: Startwaffe wählen               8 Boss: Kommandant Gōzan
//   4 Erste Gegner: Schlagkette, schwerer Schlag 9 Sieg: Dorf gerettet, erster Skill-Tree
//  Checkpoints: Stirbt man, geht es am Anfang des letzten Kampf-Abschnitts weiter.
// ============================================================

const STARTER_WEAPONS = ['tanto', 'bo', 'kanabo'];
const ELDER = 'Ältester Haru';
const BOSS_NAME = 'Gōzan';
const BARREL_X = 650;

function villagerLook(R) {
  const pick = a => a[(R() * a.length) | 0];
  return { skin: pick(LOOK_OPTIONS.skin), hair: pick(LOOK_OPTIONS.hair.slice(0, 3)), outfit: pick(['#7a6a52', '#4a5a6a', '#6a4a3a', '#5a5a3a', '#8a7a62']), accent: pick(['#a3282b', '#2f6b4a', '#3d6fb5', '#c9a24a']) };
}

const Story = {
  active: false, beat: 0, bt: 0, cp: 0, npcs: [], flags: {}, hint: null, dialog: [], dlgT: 0,
  boss: null, letter: 0, fade: 0, wave: 0, R: rng(5),

  // ---------- Werkzeuge ----------
  setHint(tpl, t = 0) { this.hint = tpl ? { tpl, t } : null; },
  talk(...lines) { for (const [who, text] of lines) this.dialog.push({ who: who || (G.player ? G.player.look.name : ''), text }); },   // ohne Sprecher: der Held denkt laut
  get talking() { return this.dialog.length > 0; },
  lock(l, r) { LEVEL.lockL = l; LEVEL.lockR = r; },
  unlock() { LEVEL.lockL = 0; LEVEL.lockR = Save.data.story.weapon || this.flags.barrel ? LEVEL.w : 720; },
  alive() { return G.enemies.filter(e => !e.dead && !e.dummy).length; },
  spawn(kind, x) {
    const e = kind === 'oni' ? new Oni(x, LEVEL.ground) : kind === 'kappa' ? new Kappa(x, LEVEL.ground) : new Gaki(x, LEVEL.ground);
    e.facing = Math.sign(G.player.x - x) || -1;
    FX.dust(x, LEVEL.ground, 8);
    G.enemies.push(e); return e;
  },
  npc(x, mode, o = {}) { const v = new Villager(x, o.look || villagerLook(this.R), mode, o); this.npcs.push(v); return v; },
  checkpoint() {
    this.cp = this.beat;
    Save.data.story.cp = this.beat; Save.write();
  },
  next() { this.beat++; this.bt = 0; this.wave = 0; const B = BEATS[this.beat]; if (B && B.enter) B.enter(this); },
  // Text mit Tastennamen füllen: {light} -> J (oder was der Spieler belegt hat)
  fmt(t) { return t.replace(/\{(\w+)\}/g, (m, a) => KEYMAP[a] ? '[' + actionKey(a) + ']' : m); },

  // ---------- Start / Neustart ----------
  start(cp = 0) {
    this.active = true;
    loadLevel('village');
    this.R = rng(5);
    this.flags = {}; this.npcs = []; this.dialog = []; this.hint = null; this.boss = null; this.letter = 0;
    G.enemies = []; G.effects = []; G.wave = 0; Combo.reset();
    G.onDeath = () => this.respawn();
    gameEvent = n => this.onEvent(n);
    this.beat = cp; this.cp = BEATS[cp].cp ? cp : 0; this.bt = 0; this.wave = 0;
    G.spawnX = BEATS[cp].spawn || 70;
    G.player.reset();
    this.unlock();
    G.cam.x = clamp(G.spawnX - VW / 2, 0, LEVEL.w - VW);
    this.fade = 1;
    if (BEATS[cp].enter) BEATS[cp].enter(this);
  },
  stop() { this.active = false; Explore.stop(); G.onDeath = null; gameEvent = () => {}; G.cutscene = false; Input.block = false; },
  respawn() {
    G.msg = { text: 'NOCH EINMAL!', t: 90 };
    const keepIntro = this.flags.bossIntro;
    this.start(this.cp);
    this.flags.bossIntro = keepIntro;
  },

  // ---------- Ereignisse aus dem Kampf ----------
  onEvent(n) {
    const B = BEATS[this.beat];
    if (B && B.on) B.on(this, n);
  },

  // ---------- jeden Frame ----------
  update() {
    if (!this.active) return;
    this.bt++;
    if (this.fade > 0) this.fade = Math.max(0, this.fade - 0.02);
    this.letter += ((G.cutscene ? 1 : 0) - this.letter) * 0.12;
    const B = BEATS[this.beat];
    if (B && B.update && B.update(this)) this.next();
    for (const v of this.npcs) v.update();
    this.npcs = this.npcs.filter(v => !v.done);
    // Dialog: läuft von selbst weiter, mit Benutzen-Taste überspringen
    if (this.dialog.length) {
      const d = this.dialog[0];
      const skip = this.dlgT > 20 && Input.buf.interact > 0;     // klappt auch in Zwischensequenzen
      if (skip) Input.buf.interact = 0;
      if (++this.dlgT > Math.max(150, d.text.length * 4) || skip) { this.dialog.shift(); this.dlgT = 0; }
    }
    if (this.hint && this.hint.t > 0 && --this.hint.t === 0) this.hint = null;
    // Feuerwand: nur mit Dash zu durchqueren
    const fw = LEVEL.fireWall, P = G.player;
    if (fw && FIRE_LEVEL > 0.3 && P.state !== 'dash' && P.state !== 'dead' && P.x + P.w / 2 > fw.x && P.x - P.w / 2 < fw.x + fw.w) {
      const fromLeft = P.x < fw.x + fw.w / 2;
      P.x = fromLeft ? fw.x - P.w / 2 - 1 : fw.x + fw.w + P.w / 2 + 1;
      if (P.inv <= 0) { P.hurt(6, fromLeft ? -2.2 : 2.2, -2.5); FX.burst(P.x, P.y - 20, ['#ff7a2a', '#ffd36b'], 10, 2, 1, 16); }
      if (!this.flags.fireHint) { this.flags.fireHint = true; this.setHint('Zu heiß! {dash} drücken: Dash. Beim Dashen bist du kurz unverwundbar.'); }
    }
    if (this.flags.victory) FIRE_LEVEL = Math.max(0, FIRE_LEVEL - 0.004);
  },

  // ---------- Zeichnen in der Welt ----------
  drawWorld(ctx) {
    if (!this.active) return;
    if (LEVEL.grid) { for (const v of this.npcs) v.draw(ctx); return; }
    // Fass mit den Waffen der Dorfwache
    const open = this.flags.barrel || Save.data.story.weapon, gy = LEVEL.ground, x = BARREL_X;
    vbox(ctx, x - 9, gy - 22, 18, 22, '#7a5230', 2);
    for (const by of [4, 11, 18]) vbox(ctx, x - 9, gy - by - 2, 18, 2, '#3a3440', 1);
    if (open) { vbox(ctx, x + 10, gy - 6, 14, 3, '#7a5230', 1); }
    else {
      vbox(ctx, x - 10, gy - 24, 20, 3, '#8a6038', 2);
      const glow = 0.25 + Math.sin(G.frame * 0.1) * 0.15;
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(255,210,120,${glow})`; ctx.fillRect(x - 12, gy - 30, 24, 30);
      ctx.globalCompositeOperation = 'source-over';
      if (Math.abs(G.player.x - x) < 28) pixelText(ctx, this.fmt('{interact} ÖFFNEN'), x, gy - 44 - ((G.frame >> 4) % 2), '#ffd36b', 'center');
    }
    for (const v of this.npcs) v.draw(ctx);
  },
  drawFront(ctx) { if (this.active) drawFires(ctx, true); },

  // ---------- HUD: Hinweise, Dialog, Bossleiste, Kinobalken ----------
  drawHUD(ctx) {
    if (!this.active) return;
    const lb = Math.round(this.letter * 18);
    if (lb > 0) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, lb); ctx.fillRect(0, VH - lb, VW, lb); }
    if (this.hint && G.settings.hints && !this.dialog.length && !G.cutscene && !G.msg) {
      const lines = wrap(asc(this.fmt(this.hint.tpl)), 34);
      const w = 296, h = lines.length * 11 + 10, x = (VW - w) / 2, y = 50;
      ctx.fillStyle = 'rgba(20,10,32,0.82)'; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#f2c14e'; ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y + h - 1, w, 1);
      lines.forEach((l, i) => pixelText(ctx, l, VW / 2, y + 6 + i * 11, '#f3e9dc', 'center'));
    }
    if (this.dialog.length) {
      const d = this.dialog[0], lines = wrap(asc(this.fmt(d.text)), 40);
      const w = 344, h = lines.length * 11 + 24, x = (VW - w) / 2, y = Math.max(34, lb + 4);   // oben, damit die Figuren frei bleiben
      ctx.fillStyle = 'rgba(16,8,26,0.9)'; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#c8372d'; ctx.fillRect(x, y, 3, h);
      pixelText(ctx, d.who.toUpperCase(), x + 10, y + 6, '#f2c14e');
      lines.forEach((l, i) => pixelText(ctx, l, x + 10, y + 18 + i * 11, '#f3e9dc'));
      if ((G.frame >> 4) % 2) pixelText(ctx, this.fmt('{interact}'), x + w - 6, y + h - 12, '#7a6a8a', 'right');
    }
    const b = this.boss;
    if (b && b.active && !b.dead) {
      const w = 260, x = (VW - w) / 2, y = VH - 16;
      pixelText(ctx, 'KOMMANDANT ' + BOSS_NAME.toUpperCase(), VW / 2, y - 12, '#ff9a7a', 'center');
      ctx.fillStyle = '#1a0f24'; ctx.fillRect(x - 1, y - 1, w + 2, 8);
      vbox(ctx, x, y, w, 6, '#3a2440', 0);
      vbox(ctx, x, y, Math.max(0, Math.round(w * b.hp / b.maxHp)), 6, b.phase === 2 ? '#ff2d55' : '#c8372d', 0);
      // Haltung (poise): bricht bei voll
      ctx.fillStyle = b.stagger > 0 ? '#ffd36b' : '#c9a24a';
      ctx.fillRect(x, y + 6, Math.round(w * (b.stagger > 0 ? 1 : b.poise / b.poiseMax)), 1);
    }
    if (this.fade > 0) { ctx.fillStyle = `rgba(0,0,0,${this.fade})`; ctx.fillRect(0, 0, VW, VH); }
  },
};
function wrap(text, n) {
  const out = []; let line = '';
  for (const w of text.split(' ')) {
    if ((line + ' ' + w).trim().length > n) { out.push(line.trim()); line = w; } else line += ' ' + w;
  }
  if (line.trim()) out.push(line.trim());
  return out;
}

// ============================================================
//  Die Abschnitte
// ============================================================
const BEATS = [
  // 0 ---------- Aufwachen ----------
  { cp: true, spawn: 70,
    enter(S) {
      const P = G.player; P.forcePose = 'lie'; P.facing = 1; P.rig = clonePose(HERO_POSES.lie);
      Input.block = true;
      S.npc(300, 'wave', { look: { skin: '#d9a477', hair: '#e8e0d0', outfit: '#3a2f4f', accent: '#c9a24a' }, name: ELDER, facing: -1 });
      S.flags.elder = S.npcs[0];
      for (let i = 0; i < 4; i++) S.npc(380 + i * 6, 'flee', { speed: 1.8 + i * 0.25, delay: 60 + i * 45 });
    },
    update(S) {
      const P = G.player;
      if (S.bt === 50) S.talk([G.player.look.name, '...Was ist das für ein Lärm? Es riecht nach Rauch...']);
      if (S.bt === 130) P.forcePose = 'land';
      if (S.bt === 170) { P.forcePose = null; Input.block = false; S.setHint('{left} / {right}: Laufen'); }
      if (S.bt === 200) S.talk(['Dorfbewohnerin', 'Lauft! Die Oni sind über den Pass gekommen!']);
      return S.bt > 170 && P.x > 210;
    } },

  // 1 ---------- Der Älteste ----------
  { enter(S) {
      S.setHint(null);
      S.talk([ELDER, 'Du lebst! Den Göttern sei Dank.'],
        [ELDER, 'Oni-Krieger überfallen Kirihara. Ihr Kommandant Gōzan führt sie an.'],
        [ELDER, 'Im Fass hinter den Kisten liegen die Waffen der Dorfwache. Nimm dir eine!'],
        [ELDER, 'Ich bringe die Kinder in Sicherheit. Rette, wen du kannst!']);
    },
    update(S) {
      const el = S.flags.elder;
      if (el && el.mode === 'wave') el.facing = Math.sign(G.player.x - el.x) || -1;
      if (!S.talking || G.player.x > 360) {
        if (el && el.mode === 'wave') { el.mode = 'flee'; el.facing = -1; el.speed = 1.5; }
        return true;
      }
      return false;
    } },

  // 2 ---------- Springen ----------
  { enter(S) { S.setHint('{jump}: Springen. Spring über den Karren!'); },
    update(S) {
      const x = G.player.x;
      if (x > 432 && !S.flags.dj) { S.flags.dj = true; S.setHint('Die Kisten sind zu hoch. Spring und drück in der Luft nochmal {jump}: Doppelsprung!'); }
      return x > 572;
    } },

  // 3 ---------- Das Fass ----------
  { enter(S) {
      if (Save.data.story.weapon) { S.flags.barrel = true; return; }
      S.lock(0, 720);
      S.setHint('Da ist das Fass! Stell dich davor und drück {interact} oder {up}.');
    },
    update(S) {
      if (S.flags.barrel) return true;
      const P = G.player;
      if (Math.abs(P.x - BARREL_X) < 28 && P.onGround && P.state === 'move' && (Input.take('interact') || Input.take('up'))) {
        G.mode = 'menu';
        UI.openBarrel(STARTER_WEAPONS, id => {
          P.look.weapon = id; Save.unlock('weapons', id);
          Save.data.look = P.look; Save.data.story.weapon = true; Save.write();
          P.refreshStats();
          S.flags.barrel = true; S.unlock();
          G.msg = { text: byId(WEAPONS, id).name.toUpperCase(), sub: 'AUSGERÜSTET', t: 120 };
          FX.burst(P.x, P.y - 24, ['#ffd36b', '#ffffff'], 24, 2.4, 2, 30, 0.05);
          S.setHint('Weiter nach rechts. Die Oni plündern die Häuser!');
          G.mode = 'play'; Input.clear();
        });
      }
      return false;
    } },

  // 4 ---------- Erste Gegner ----------
  { cp: true, spawn: 700,
    enter(S) { S.flags.cower1 = S.npc(1010, 'cower', { facing: -1 }); },
    update(S) {
      const P = G.player;
      if (S.wave === 0 && P.x > 800) {
        S.wave = 1; S.lock(740, 1130);
        S.spawn('gaki', 1100);
        S.talk(['Oni-Plünderer', 'Hehe, noch einer! Den nehm ich mir!']);
        S.setHint('{light}: Schlagen. Mehrmals drücken = Schlagkette.');
      } else if (S.wave === 1 && !S.alive()) {
        S.wave = 2; S.spawn('gaki', 1110); S.spawn('gaki', 770);
        S.setHint('Zwei auf einmal! {heavy}: Schwerer Schlag. Probier die Kette {light} {light} {heavy}.');
      } else if (S.wave === 2 && !S.alive()) {
        S.wave = 3; S.spawn('gaki', 1100);
        S.setHint('Zeigt ein Gegner ein rotes !, holt er aus. Drück kurz vor dem Treffer {parry}: Parieren! Danach machst du mehr Schaden.');
      } else if (S.wave === 3 && !S.alive()) {
        S.unlock(); G.msg = { text: 'GUT GEMACHT', t: 90 };
        const v = S.flags.cower1; if (v) { v.mode = 'flee'; v.facing = -1; v.speed = 2; }
        S.talk(['Dorfbewohner', 'Danke! Sie haben Gōzan zum Dorfplatz gebracht, ganz im Osten!']);
        S.setHint(null);
        return true;
      }
      return false;
    },
    on(S, n) {
      if (n === 'parry' && S.wave === 3 && !S.flags.parried) { S.flags.parried = true; S.setHint('Pariert! Jetzt zurückschlagen: Konter machen 50 % mehr Schaden.', 240); }
    } },

  // 5 ---------- Uppercut & Luftkombo ----------
  { cp: true, spawn: 1150,
    update(S) {
      const P = G.player;
      if (S.wave === 0 && P.x > 1220) {
        S.wave = 1; S.lock(1170, 1560);
        S.spawn('gaki', 1480); S.spawn('gaki', 1530);
        S.setHint('{up} + {heavy}: Uppercut. Schleudert Gegner in die Luft.');
      } else if (S.wave === 1 && !S.alive()) {
        S.unlock(); G.msg = { text: 'STARK!', t: 90 }; S.setHint(null);
        return true;
      }
      return false;
    },
    on(S, n) {
      if (n === 'atk:upper' && !S.flags.up) { S.flags.up = true; S.setHint('Spring hinterher ({jump}) und schlag in der Luft: {light} {light}!'); }
      else if ((n === 'atk:a1' || n === 'atk:a2') && S.flags.up && !S.flags.air) {
        S.flags.air = true; S.setHint('Luftkombo! Je mehr verschiedene Moves in einer Kombo, desto besser deine Stil-Note (oben rechts).', 400);
      }
    } },

  // 6 ---------- Feuerwand ----------
  { cp: true, spawn: 1580,
    update(S) {
      if (G.player.x > 1600 && !S.flags.fireIntro) { S.flags.fireIntro = true; S.setHint('Brennende Trümmer! {dash}: Dash. Beim Dashen bist du kurz unverwundbar und kommst durchs Feuer.'); }
      if (G.player.x > 1700) { S.setHint(null); return true; }
      return false;
    } },

  // 7 ---------- Großer Oni: Packen, Werfen, Downslam ----------
  { cp: true, spawn: 1720,
    update(S) {
      const P = G.player;
      if (S.wave === 0 && P.x > 1790) {
        S.wave = 1; S.lock(1720, 2110);
        S.spawn('oni', 2050); S.spawn('gaki', 1990);
        S.talk(['Oni-Krieger', 'Der Kommandant will keine Störung. Zerquetschen!']);
        S.setHint('{grab}: Packen. Dann Richtung halten ({up} {down} {left} {right}) und der Gegner fliegt.');
      } else if (S.wave === 1 && !S.alive()) {
        S.unlock(); G.msg = { text: 'DER WEG IST FREI', t: 100 };
        S.setHint('Auf zum Dorfplatz!', 240);
        return true;
      }
      return false;
    },
    on(S, n) {
      if (n === 'throw' && !S.flags.thr) { S.flags.thr = true; S.setHint('In der Luft {down} + {heavy}: Downslam. Gegner prallen vom Boden ab.'); }
      else if (n === 'slam' && S.flags.thr && !S.flags.sl) { S.flags.sl = true; S.setHint('Kombiniere alles: Packen, Uppercut, Luftkombo, Downslam!', 360); }
    } },

  // 8 ---------- Boss: Kommandant Gōzan ----------
  { cp: true, spawn: 2130,
    enter(S) {
      S.npc(2350, 'cower', { facing: -1 }); S.npc(2372, 'cower', { facing: -1 }); S.npc(2520, 'cower', { facing: -1 });
    },
    update(S) {
      const P = G.player;
      if (S.wave === 0 && P.x > 2215) {
        S.wave = 1; S.lock(2150, 2590);
        const b = S.boss = new OniBoss(2470, LEVEL.ground); b.facing = -1;
        G.enemies.push(b);
        if (!S.flags.bossIntro) {
          G.cutscene = true; Input.block = true;
          S.talk([BOSS_NAME, 'Noch einer, der sich wehrt? Ganz Kirihara liegt mir zu Füßen.'],
            [BOSS_NAME, 'Dieses Dorf gehört jetzt dem Fürsten der Unterwelt. Knie nieder!'],
            [P.look.name, 'Niemals. Verschwinde aus meinem Dorf!']);
        }
      } else if (S.wave === 1 && !S.talking) {
        S.wave = 2; S.flags.bossIntro = true;
        G.cutscene = false; Input.block = false; Input.clear();
        S.boss.active = true; S.boss.cd = 40;
        G.msg = { text: 'KOMMANDANT GŌZAN', sub: 'ANFÜHRER DER ONI-HORDE', t: 120 };
        S.setHint('Er ist unaufhaltsam, bis seine Haltung bricht (goldene Linie). Spring über Bodenwellen, weich dem Sturmangriff mit {dash} aus. Paraden mit {parry} brechen seine Haltung schnell!', 480);
      }
      return S.flags.bossDead && S.bt > 0;
    },
    on(S, n) {
      if (n === 'bossSummon') {
        S.talk([BOSS_NAME, 'Krieger! Zu mir!']);
        S.spawn('gaki', 2170); S.spawn('gaki', 2570);
      } else if (n === 'bossStagger' && !S.flags.stag) { S.flags.stag = true; S.setHint('Er ist betäubt! Jetzt volle Kombo!', 180); }
      else if (n === 'bossCrash' && !S.flags.crash) { S.flags.crash = true; S.talk([BOSS_NAME, 'Grrr... diese verfluchte Mauer!']); }
      else if (n === 'bossDead') S.flags.bossDead = true;
    } },

  // 9 ---------- Sieg ----------
  { enter(S) {
      S.flags.victory = true; S.unlock(); S.setHint(null); S.dialog = [];
      G.msg = { text: 'DORF GERETTET', sub: 'KOMMANDANT GŌZAN BESIEGT', t: 180 };
      for (const e of G.enemies) if (!e.dead) { e.dying = true; e.hitstun = 1; }   // der Rest flieht
      for (const v of S.npcs) if (v.mode === 'cower') v.mode = 'cheer';
      const el = S.npc(2000, 'idle', { look: { skin: '#d9a477', hair: '#e8e0d0', outfit: '#3a2f4f', accent: '#c9a24a' }, name: ELDER });
      el.walkTo(2260, 'wave', 1.6); S.flags.elder = el;
      for (let i = 0; i < 4; i++) S.npc(1960 - i * 30, 'idle', { delay: i * 20 }).walkTo(2200 + i * 26, 'cheer', 1.6 + i * 0.1);
    },
    update(S) {
      if (S.bt === 200) S.talk([ELDER, 'Du hast es geschafft! Kirihara ist gerettet!'],
        [ELDER, 'Der Oni trug dieses alte Siegel bei sich. Sieh nur, es leuchtet, wenn du es berührst...']);
      if (S.bt > 200 && !S.talking && !S.flags.seal) {
        S.flags.seal = true;
        Skills.track('chapter1');            // schaltet den Skill-Tree Sonnenrad frei
        Skills.equip('sonne'); Skills.grantFree('sonne:tech'); G.player.ki = KI_MAX;   // erste Technik geschenkt
        S.talk([ELDER, 'Das Siegel des Sonnenrads! Mit {skill1} wirfst du eine Sonnenscheibe. Das kostet Ki, und Ki sammelst du mit Treffern.'],
          [ELDER, 'Es gibt viele solcher Siegel in allen Ländern und Zeiten. Ruh dich aus, Held. Deine Reise beginnt erst.']);
      }
      if (S.flags.seal && !S.talking) {
        Save.data.story.done = true; Save.write(); S.flags.fromTutorial = true;
        S.setHint('Probier die Sonnenscheibe mit {skill1} an der Strohpuppe aus!', 420);
        return true;                         // Tutorial vorbei: weiter geht es frei im Dorf
      }
      return false;
    } },

  // 10 ---------- Kirihara in Frieden: frei herumlaufen, Strohpuppe zum Üben ----------
  { cp: true, spawn: 2260,
    enter(S) {
      S.checkpoint();
      if (!S.flags.victory) { S.flags.victory = true; FIRE_LEVEL = 0; S.unlock(); }   // direkt geladen (Weiterspielen)
      S.flags.free = true;
      if (!G.enemies.some(e => e.dummy)) G.enemies.push(new Dummy(2440));
      Explore.begin(!S.flags.fromTutorial);
    },
    update() { return false; } },
];
