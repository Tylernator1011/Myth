'use strict';
// ============================================================
//  Menüs über dem Spielfeld: Titel, Charakter-Erstellung, Fass (Startwaffe),
//  Pause-Menü (Ausrüstung, Steuerung, Einstellungen)
// ============================================================

const UI = {
  box: null, previews: [], capture: null, tab: 'gear', onClose: null,
  // von main.js gesetzt:
  onNewGame: null, onContinue: null, onArena: null, onTitle: null, onCheckpoint: null,

  init() {
    this.box = document.getElementById('ui');
    setInterval(() => this.animatePreviews(), 33);
    addEventListener('keydown', e => {
      if (this.box.hidden) return;
      if (this.capture) {                          // Taste neu belegen (Entf leert den Platz)
        e.preventDefault(); e.stopPropagation();
        if (e.code === 'Delete') this.finishCapture(null);
        else if (e.code === 'Escape') this.finishCapture(undefined);
        else this.finishCapture(e.code);
        return;
      }
      if (e.code === 'Escape' && this.onClose) { e.preventDefault(); this.onClose(); }
    }, true);
    // Maustasten und Mausrad lassen sich genauso belegen
    addEventListener('mousedown', e => {
      if (!this.capture || this.box.hidden) return;
      e.preventDefault(); e.stopPropagation();
      this.finishCapture('Mouse' + e.button);
    }, true);
    addEventListener('mouseup', e => { if (this.justCaptured && (e.button === 3 || e.button === 4)) e.preventDefault(); }, true);
    addEventListener('click', e => { if (this.justCaptured) { e.preventDefault(); e.stopPropagation(); } }, true);
    addEventListener('contextmenu', e => { if (this.capture || this.justCaptured) e.preventDefault(); }, true);
    addEventListener('wheel', e => {
      if (!this.capture || this.box.hidden || !e.deltaY) return;
      e.preventDefault();
      this.finishCapture(e.deltaY < 0 ? 'WheelUp' : 'WheelDown');
    }, { capture: true, passive: false });
  },
  finishCapture(code) {
    const c = this.capture; this.capture = null;
    if (code !== undefined) Settings.bind(c.a, code, c.slot);
    // der Klick, der zum Mausdruck gehört, soll keinen Knopf im Menü auslösen
    this.justCaptured = true; setTimeout(() => { this.justCaptured = false; }, 250);
    this.renderPause();
  },
  el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; },
  btn(text, fn, cls = 'btn') {
    const b = this.el('button', cls, text); b.type = 'button';
    b.addEventListener('click', fn); return b;
  },
  show(cls, build, onClose = null) {
    this.previews = []; this.onClose = onClose;
    const b = this.box;
    b.className = 'ui ' + cls; b.innerHTML = ''; b.hidden = false;
    build(b);
    const f = b.querySelector('[autofocus], button, input'); if (f) f.focus();
  },
  close() {
    this.box.hidden = true; this.box.innerHTML = ''; this.previews = []; this.onClose = null; this.capture = null;
    document.getElementById('game').focus();
  },
  get open() { return !this.box.hidden; },

  // Echtes Vollbild (Browser erlaubt das nur direkt nach einem Klick oder Tastendruck)
  enterFull() {
    const el = document.documentElement;
    if (document.fullscreenElement || !el.requestFullscreen) return;
    el.requestFullscreen({ navigationUI: 'hide' }).then(() => {
      // Esc soll das Pause-Menü öffnen statt das Vollbild zu beenden (Chrome/Edge: Esc lange halten beendet es)
      if (navigator.keyboard && navigator.keyboard.lock) navigator.keyboard.lock(['Escape']).catch(() => {});
    }).catch(() => {});
  },
  exitFull() { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); },

  // Kleine Live-Vorschau einer Figur
  preview(look, poses, size = 64, scale = 3) {
    const c = this.el('canvas', 'pv'); c.width = size; c.height = size;
    c.style.width = size * scale + 'px'; c.style.height = size * scale + 'px';
    const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;
    this.previews.push({ c, ctx, look, poses, rig: clonePose(HERO_POSES.idle), t: (Math.random() * 40) | 0, size });
    return c;
  },
  animatePreviews() {
    for (const p of this.previews) {
      p.t++;
      const name = p.poses[(p.t / 36 | 0) % p.poses.length];
      lerpPose(p.rig, heroPose(name, p.t), 0.3);
      p.ctx.clearRect(0, 0, p.size, p.size);
      p.ctx.fillStyle = '#2a1a3a'; p.ctx.fillRect(0, p.size - 6, p.size, 6);
      drawHero(p.ctx, p.size / 2 - 4, p.size - 6, 1, p.rig, p.look, { grounded: true, t: p.t, vx: name === 'run' ? 2 : 0 });
    }
  },

  // ---------- Titel ----------
  openTitle() {
    this.show('title', b => {
      b.append(this.el('h2', 'logo', 'Mythenriss'));
      const col = this.el('div', 'stack');
      const s = Save.data;
      if (s) {
        const where = s.story.done ? (s.world && typeof ROOMS !== 'undefined' && ROOMS[s.world.shrine] ? ROOMS[s.world.shrine].name : 'Kirihara') : 'Tutorial ' + Math.min(10, s.story.cp + 1) + '/9';
        col.append(this.btn(`Weiterspielen (${s.look.name} · ${where})`, () => this.onContinue()));
      }
      col.append(this.btn('Neues Spiel', () => {
        if (s && !confirm('Dein bisheriger Spielstand wird überschrieben. Neues Spiel starten?')) return;
        this.openCreate();
      }));
      if (s && s.story.done) col.append(this.btn('Trainingsarena', () => this.onArena()));
      col.append(this.btn('Einstellungen & Steuerung', () => this.openPause('keys', true)));
      if (window.desktop) col.append(this.btn('Beenden', () => window.desktop.quit(), 'btn ghost'));
      b.append(col);
      b.append(this.el('p', 'foot', 'Esc im Spiel: Pause-Menü mit Ausrüstung, Steuerung und Einstellungen. ' + (window.desktop ? 'Der Spielstand wird auf diesem PC gespeichert und bleibt bei Updates erhalten. F11: Vollbild.' + (window.desktop.version ? ' Version ' + window.desktop.version + '.' : '') : 'Der Spielstand wird in diesem Browser gespeichert.')));
    });
  },

  // ---------- Charakter-Erstellung ----------
  openCreate() {
    const look = Object.assign({}, DEFAULT_LOOK, { weapon: 'faust', armor: 'gewand' });
    this.show('create', b => {
      b.append(this.el('h2', null, 'Erschaffe deinen Charakter'));
      b.append(this.el('p', 'sub', 'Wähle Volk, Namen und Farben. Waffen, Rüstungen, Traits und Skill-Trees findest du im Spiel.'));
      const grid = this.el('div', 'cgrid');
      const left = this.el('div', 'cleft');
      left.append(this.preview(look, ['idle', 'run', 'jab', 'kick', 'idle', 'upper'], 64, 3));
      const name = this.el('input'); name.id = 'cname'; name.maxLength = 10; name.value = look.name; name.autocomplete = 'off';
      name.setAttribute('aria-label', 'Name');
      name.addEventListener('input', () => { look.name = name.value.replace(/[^A-Za-zÄÖÜäöüß0-9 \-]/g, '').slice(0, 10) || 'Held'; });
      const nl = this.el('label', 'namel'); nl.append(this.el('span', null, 'Name'), name);
      left.append(nl);
      const colors = this.el('div', 'colors');
      const drawColors = () => {
        colors.innerHTML = '';
        const skinName = { tengu: 'Gefieder', vanara: 'Fell', rakshasa: 'Fell' }[look.race] || 'Haut';
        const labels = { skin: skinName, hair: look.race === 'tengu' ? 'Kamm' : 'Haare', outfit: 'Gewand', accent: 'Akzent' };
        for (const key of Object.keys(LOOK_OPTIONS)) {
          const row = this.el('div', 'lrow'); row.append(this.el('span', null, labels[key]));
          const sw = this.el('div', 'swatches');
          const opts = key === 'skin' ? (RACE_SKINS[look.race] || LOOK_OPTIONS.skin) : LOOK_OPTIONS[key];
          for (const col of opts) {
            const s = this.btn('', () => { look[key] = col; for (const o of sw.children) o.setAttribute('aria-pressed', o === s); }, 'sw');
            s.style.background = col; s.setAttribute('aria-label', labels[key] + ' ' + col); s.setAttribute('aria-pressed', look[key] === col);
            sw.append(s);
          }
          row.append(sw); colors.append(row);
        }
      };
      const fitSkin = () => { const p = RACE_SKINS[look.race]; if (p && !p.includes(look.skin)) look.skin = p[0]; };
      fitSkin(); drawColors();
      left.append(colors);
      const right = this.el('div', 'cright');
      right.append(this.el('h3', null, 'Volk'));
      const races = this.el('div', 'cards');
      const drawRaces = () => {
        races.innerHTML = '';
        for (const r of RACES) {
          const c = this.btn('', () => { look.race = r.id; fitSkin(); drawRaces(); drawColors(); }, 'card');
          c.setAttribute('aria-pressed', look.race === r.id);
          const bd = this.el('span', 'badge w' + r.w, WEIGHT[r.w]);
          c.append(this.el('span', 'cn', r.name), bd, this.el('span', 'cm', `${r.myth} · ${r.hp} Leben`), this.el('span', 'cd', r.desc));
          races.append(c);
        }
      };
      drawRaces();
      right.append(races, this.el('p', 'note', 'Die Gewichtsklasse zählt später: Waffen und Rüstungen, die schwerer sind als dein Volk, machen dich langsamer.'));
      grid.append(left, right);
      b.append(grid);
      const go = this.btn('Abenteuer beginnen', () => this.onNewGame(look), 'btn big');
      const back = this.btn('Zurück', () => this.openTitle(), 'btn ghost');
      const row = this.el('div', 'row'); row.append(back, go); b.append(row);
    }, () => this.openTitle());
  },

  // ---------- Fass: eine Startwaffe auswählen ----------
  openBarrel(ids, cb) {
    const P = G.player, race = byId(RACES, P.look.race);
    this.show('barrel', b => {
      b.append(this.el('h2', null, 'Die Waffen der Dorfwache'));
      b.append(this.el('p', 'sub', 'Im Fass liegen drei Waffen. Du kannst nur eine mitnehmen.'));
      const row = this.el('div', 'wgrid');
      for (const id of ids) {
        const W = byId(WEAPONS, id), look = Object.assign({}, P.look, { weapon: id });
        const over = Math.max(0, W.w - race.w) * (race.adapt ? 0.5 : 1);
        const c = this.el('div', 'wcard');
        c.append(this.preview(look, ['idle', ...MOVESETS[id].l1.poses, ...MOVESETS[id].heavy.poses === 'spin' ? ['spin'] : MOVESETS[id].heavy.poses], 64, 2));
        const head = this.el('div', 'whead');
        head.append(this.el('b', null, W.name), this.el('span', 'badge w' + W.w, WEIGHT[W.w]));
        c.append(head, this.el('p', 'cm', `Tempo: ${W.tempo} · Reichweite ${W.reach ? '+' + W.reach + ' px' : 'kurz'}`), this.el('p', 'cd', W.desc));
        c.append(this.el('p', over ? 'warnline' : 'okline', over
          ? `Zu schwer für ${race.name}: Angriffe ${Math.round(PENALTY.weapon * over * 100)} % langsamer.`
          : `Passt zu deinem Volk (${race.name}).`));
        c.append(this.btn('Nehmen', () => { this.close(); cb(id); }, 'btn'));
        row.append(c);
      }
      b.append(row);
    });
  },

  // ---------- Pause-Menü ----------
  openPause(tab = 'gear', fromTitle = false) {
    this.tab = fromTitle && tab === 'gear' ? 'keys' : tab;
    this.fromTitle = fromTitle;
    this.show('pause', () => this.renderPause(), () => fromTitle ? this.openTitle() : this.resume());
  },
  resume() { this.close(); G.mode = 'play'; Input.clear(); },
  renderPause() {
    const b = this.box; b.innerHTML = '';
    b.append(this.el('h2', null, this.fromTitle ? 'Einstellungen' : 'Pause'));
    const tabs = this.el('div', 'tabs'); tabs.setAttribute('role', 'tablist');
    const list = this.fromTitle ? [['keys', 'Steuerung'], ['opts', 'Einstellungen']] : [['gear', 'Ausrüstung'], ['keys', 'Steuerung'], ['opts', 'Einstellungen']];
    for (const [id, label] of list) {
      const t = this.btn(label, () => { this.tab = id; this.renderPause(); }, 'tab');
      t.setAttribute('role', 'tab'); t.setAttribute('aria-selected', this.tab === id);
      tabs.append(t);
    }
    b.append(tabs);
    const body = this.el('div', 'tbody');
    if (this.tab === 'gear') this.gearTab(body);
    else if (this.tab === 'keys') this.keysTab(body);
    else this.optsTab(body);
    b.append(body);
    const row = this.el('div', 'row');
    if (this.fromTitle) row.append(this.btn('Zurück', () => this.openTitle(), 'btn'));
    else {
      row.append(this.btn('Weiterspielen', () => this.resume(), 'btn big'));
      if (Story.active && !Story.flags.victory) row.append(this.btn('Zum letzten Checkpoint', () => { this.close(); this.onCheckpoint(); }, 'btn ghost'));
      row.append(this.btn('Hauptmenü', () => { this.close(); this.onTitle(); }, 'btn ghost'));
    }
    b.append(row);
    b.append(this.el('p', 'foot', 'Esc: zurück zum Spiel'));
  },
  gearTab(body) {
    const P = G.player, S = Save.data;
    const sec = (title, note) => { const d = this.el('div', 'gsec'); d.append(this.el('h3', null, title)); if (note) d.append(this.el('p', 'note', note)); body.append(d); return d; };
    const pick = (list, ids, key) => {
      const d = this.el('div', 'cards');
      for (const it of list.filter(x => ids.includes(x.id))) {
        const c = this.btn('', () => { P.look[key] = it.id; S.look = P.look; Save.write(); const hp = P.hp; P.refreshStats(); P.hp = Math.min(hp, P.maxHp); this.renderPause(); }, 'card');
        c.setAttribute('aria-pressed', P.look[key] === it.id);
        c.append(this.el('span', 'cn', it.name), this.el('span', 'badge w' + it.w, WEIGHT[it.w]), this.el('span', 'cd', it.desc));
        d.append(c);
      }
      return d;
    };
    sec('Waffe').append(pick(WEAPONS, S.unlocked.weapons, 'weapon'));
    sec('Rüstung').append(pick(ARMORS, S.unlocked.armors, 'armor'));
    const st = computeStats(P.look);
    const warn = [];
    if (st.overW > 0) warn.push(`${st.weapon.name} ist zu schwer für dein Volk: Angriffe ${Math.round(PENALTY.weapon * st.overW * 100)} % langsamer.`);
    if (st.overA > 0) warn.push(`${st.armor.name} ist zu schwer: ${Math.round(PENALTY.move * st.overA * 100)} % langsamer.`);
    if (warn.length) for (const w of warn) body.lastChild.append(this.el('p', 'warnline', w));
    // Traits
    const tr = sec('Traits', S.unlocked.traits.length ? `${G.traits.length} / ${TRAIT_SLOTS} Plätze` : 'Noch keine Traits gefunden. Sie verändern, wie deine Kombos funktionieren.');
    if (S.unlocked.traits.length) {
      const d = this.el('div', 'cards');
      for (const T of TRAITS.filter(t => S.unlocked.traits.includes(t.id))) {
        const on = G.traits.includes(T.id);
        const c = this.btn('', () => {
          G.traits = on ? G.traits.filter(t => t !== T.id) : G.traits.concat(T.id).slice(-TRAIT_SLOTS);
          S.traits = G.traits; Save.write(); this.renderPause();
        }, 'card');
        c.setAttribute('aria-pressed', on);
        c.append(this.el('span', 'cn', T.name), this.el('span', 'cd', T.desc));
        d.append(c);
      }
      tr.append(d);
    }
    // Skill-Trees
    const un = Skills.data.unlocked;
    const sk = sec('Skill-Trees', un.length ? `${Skills.data.equipped.length} / ${SKILL_SLOTS} gelernt · Techniken auf ${SKILL_KEYS.map((k, i) => actionKey('skill' + (i + 1))).join(' / ')}` : 'Noch keine Skill-Trees. Du findest ihre Siegel auf deiner Reise.');
    if (un.length) {
      const d = this.el('div', 'cards');
      for (const T of SKILL_TREES.filter(t => un.includes(t.id))) {
        const on = Skills.data.equipped.includes(T.id), lv = Skills.level(T.id);
        const c = this.btn('', () => { if (on) Skills.unequip(T.id); else Skills.equip(T.id); this.renderPause(); }, 'card');
        c.setAttribute('aria-pressed', on);
        c.style.setProperty('--tc', T.col);
        c.append(this.el('span', 'cn', T.name), this.el('span', 'cm', `Stufe ${lv} · ${T.ki} Ki · ${T.myth}`), this.el('span', 'cd', T.lv.slice(0, lv).join(' ')));
        if (!on && Skills.data.equipped.length >= SKILL_SLOTS) c.disabled = true;
        d.append(c);
      }
      sk.append(d);
    }
    body.append(this.el('p', 'note', 'Weitere Waffen, Rüstungen, Traits und Skill-Trees schaltest du im Spiel frei.'));
  },
  keysTab(body) {
    const t = this.el('table', 'keys');
    const head = this.el('tr');
    head.append(this.el('th', null, 'Aktion'), this.el('th', null, 'Taste 1'), this.el('th', null, 'Taste 2'));
    t.append(head);
    for (const a in DEFAULT_KEYS) {
      const tr = this.el('tr');
      tr.append(this.el('td', null, ACTION_NAMES[a]));
      for (const slot of [0, 1]) {
        const td = this.el('td'), code = KEYMAP[a][slot];
        const waiting = this.capture && this.capture.a === a && this.capture.slot === slot;
        const label = waiting ? 'Taste oder Maus…' : code ? keyLabel(code) : '–';
        const b = this.btn(label, () => { if (!this.justCaptured) { this.capture = { a, slot }; this.renderPause(); } }, 'keybtn' + (code ? '' : ' empty') + (waiting ? ' wait' : ''));
        b.setAttribute('aria-label', `${ACTION_NAMES[a]}, Taste ${slot + 1}: ${code ? keyLabel(code) : 'nicht belegt'}. Klicken zum Ändern`);
        td.append(b); tr.append(td);
      }
      t.append(tr);
    }
    body.append(this.el('p', 'note', 'Auf einen Platz klicken, dann eine Taste, eine Maustaste (links, rechts, Mitte, Seitentasten) oder das Mausrad drücken. Entf leert den Platz, Esc bricht ab. Esc selbst bleibt die Pause-Taste.'));
    body.append(t);
    body.append(this.btn('Standard-Belegung', () => { Settings.resetKeys(); this.renderPause(); }, 'btn ghost'));
    body.append(this.el('p', 'note', 'Controller: A springen, X schlagen, Y schwer, B packen, RT dashen, LT parieren, LB/RB/linker Stick Techniken, Steuerkreuz hoch benutzen, Start Pause.'));
    if (this.capture) setTimeout(() => { const f = body.querySelector('.keybtn:focus'); if (f) f.blur(); }, 0);
  },
  optsTab(body) {
    const opt = (key, label, desc) => {
      const l = this.el('label', 'opt');
      const c = this.el('input'); c.type = 'checkbox'; c.checked = !!G.settings[key];
      c.addEventListener('change', () => { G.settings[key] = c.checked; Settings.write(); });
      const txt = this.el('span'); txt.append(this.el('b', null, label), this.el('small', null, desc));
      l.append(c, txt); body.append(l);
    };
    opt('hints', 'Tutorial-Hinweise', 'Zeigt Tipps zu Tasten und Kombos oben im Bild.');
    opt('shake', 'Bildschirmwackeln', 'Wackeln bei harten Treffern.');
    opt('nums', 'Schadenszahlen', 'Zeigt den Schaden über den Gegnern.');
    opt('full', 'Vollbild beim Spielstart', 'Schaltet automatisch in den Vollbildmodus, sobald du spielst.');
    body.append(this.btn(document.fullscreenElement ? 'Vollbild jetzt beenden' : 'Jetzt Vollbild', () => {
      if (document.fullscreenElement) this.exitFull(); else this.enterFull();
      setTimeout(() => this.renderPause(), 250);
    }, 'btn ghost'));
  },
};
