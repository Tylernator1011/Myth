'use strict';
// ============================================================
//  Menüs über dem Spielfeld: Titel, Charakter-Erstellung, Fass (Startwaffe),
//  Pause-Menü (Ausrüstung, Steuerung, Einstellungen)
// ============================================================

const UI = {
  box: null, previews: [], capture: null, tab: 'char', sub: null, detail: null, slotSel: 'weapon', bigPv: null, onClose: null,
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
      if (e.code === 'Escape' && this.onClose) { e.preventDefault(); this.onClose(); return; }
      if (this.box.classList.contains('pause') && !e.repeat && (e.code === 'KeyQ' || e.code === 'KeyE') && !(e.target && e.target.tagName === 'INPUT' && e.target.type === 'text')) {
        e.preventDefault(); this.switchTab(e.code === 'KeyQ' ? -1 : 1);
      }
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
  preview(look, poses, size = 64, scale = 3, floor = '#2a1a3a') {
    const c = this.el('canvas', 'pv'); c.width = size; c.height = size;
    c.style.width = size * scale + 'px'; c.style.height = size * scale + 'px';
    const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;
    this.previews.push({ c, ctx, look, poses, rig: clonePose(HERO_POSES.idle), t: (Math.random() * 40) | 0, size, floor });
    return c;
  },
  animatePreviews() {
    for (const p of this.previews) {
      p.t++;
      const name = p.poses[(p.t / 36 | 0) % p.poses.length];
      lerpPose(p.rig, heroPose(name, p.t), 0.3);
      p.ctx.clearRect(0, 0, p.size, p.size);
      p.ctx.fillStyle = p.floor; p.ctx.fillRect(0, p.size - 6, p.size, 6);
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
      b.append(this.el('p', 'foot', 'Esc im Spiel: Menü mit Charakter, Quests, Skill-Baum und System. ' + (window.desktop ? 'Der Spielstand wird auf diesem PC gespeichert und bleibt bei Updates erhalten. F11: Vollbild.' + (window.desktop.version ? ' Version ' + window.desktop.version + '.' : '') : 'Der Spielstand wird in diesem Browser gespeichert.')));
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
          c.append(this.el('span', 'cn', r.name), bd, this.el('span', 'cm', `${r.hp} Leben`), this.el('span', 'cd', r.desc));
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

  // ---------- Pause-Menü (schwarz mit Gold) ----------
  //  Tabs: Charakter · Quests · Skill-Baum · System. Q / E wechseln die Tabs.
  PAUSE_TABS: [['char', 'Charakter'], ['quests', 'Quests'], ['skills', 'Skill-Baum'], ['system', 'System']],
  openPause(tab = 'char', fromTitle = false) {
    const old = { gear: 'char', keys: 'system', opts: 'system' };
    if (old[tab] === 'system') this.sub = tab;
    this.tab = fromTitle ? 'system' : old[tab] || tab;
    if (fromTitle && !['keys', 'opts', 'help'].includes(this.sub)) this.sub = 'keys';
    if (!this.sub) this.sub = 'opts';
    this.fromTitle = fromTitle; this.detail = null;
    this.show('pause', () => this.renderPause(), () => fromTitle ? this.openTitle() : this.resume());
  },
  resume() { this.close(); G.mode = 'play'; Input.clear(); },
  switchTab(step) {
    if (this.fromTitle) return;
    const ids = this.PAUSE_TABS.map(t => t[0]), i = ids.indexOf(this.tab);
    this.tab = ids[(i + step + ids.length) % ids.length]; this.detail = null; this.renderPause();
    const t = this.box.querySelector('.tab[aria-selected=true]'); if (t) t.focus();
  },
  renderPause() {
    const b = this.box; b.innerHTML = ''; this.previews = [];
    const head = this.el('div', 'mhead');
    const tabs = this.el('div', 'tabs'); tabs.setAttribute('role', 'tablist');
    const list = this.fromTitle ? [['system', 'System']] : this.PAUSE_TABS;
    if (!this.fromTitle) tabs.append(this.el('kbd', 'tabkey', 'Q'));
    for (const [id, label] of list) {
      const t = this.btn(label, () => { this.tab = id; this.detail = null; this.renderPause(); }, 'tab');
      t.setAttribute('role', 'tab'); t.setAttribute('aria-selected', this.tab === id);
      tabs.append(t);
    }
    if (!this.fromTitle) tabs.append(this.el('kbd', 'tabkey', 'E'));
    head.append(tabs);
    b.append(head);
    const body = this.el('div', 'tbody t-' + this.tab);
    if (this.tab === 'char') this.charTab(body);
    else if (this.tab === 'quests') this.questTab(body);
    else if (this.tab === 'skills') this.skillTab(body);
    else this.systemTab(body);
    b.append(body);
    b.append(this.el('p', 'foot', this.fromTitle ? 'Esc: zurück zum Titel' : 'Q / E: Tab wechseln · Esc: zurück zum Spiel'));
  },
  panel(title, cls = '') {
    const p = this.el('section', 'panel ' + cls);
    if (title) p.append(this.el('h3', null, title));
    return p;
  },

  // ---------- Tab: Charakter ----------
  //  Links: Ausrüstungs-Slots und Inventar (Klick auf ein Teil rüstet es aus).
  //  Mitte: große Figur. Rechts: alle Werte.
  charTab(body) {
    const P = G.player, S = Save.data;
    if (!['weapon', 'armor'].includes(this.slotSel)) this.slotSel = 'weapon';
    const key = this.slotSel, isW = key === 'weapon';

    // ----- links: Slots, Inventar, Details, Traits -----
    const left = this.el('div', 'eqcol');
    left.append(this.el('h3', null, 'Ausrüstung'));
    const slots = this.el('div', 'eqslots');
    for (const [k, label] of [['weapon', 'Waffe'], ['armor', 'Rüstung']]) {
      const it = byId(k === 'weapon' ? WEAPONS : ARMORS, P.look[k]);
      const s = this.btn('', () => { this.slotSel = k; this.detail = null; this.renderPause(); }, 'eqslot');
      s.setAttribute('aria-pressed', key === k);
      s.setAttribute('aria-label', `${label}: ${it.name}. Inventar öffnen`);
      s.append(this.itemIcon(k, it.id), this.el('small', null, label));
      slots.append(s);
    }
    for (const label of ['Talisman', 'Relikt']) {           // Plätze für später
      const s = this.el('div', 'eqslot locked'); s.title = 'Kommt bald';
      s.append(this.el('span', 'lock', '?'), this.el('small', null, label));
      slots.append(s);
    }
    left.append(slots);

    left.append(this.el('h4', null, 'Inventar · ' + (isW ? 'Waffen' : 'Rüstungen')));
    const inv = this.el('div', 'inv');
    const list = (isW ? WEAPONS : ARMORS).filter(x => S.unlocked[isW ? 'weapons' : 'armors'].includes(x.id));
    const det = this.el('div', 'detail');
    for (const it of list) {
      const on = P.look[key] === it.id;
      const c = this.btn('', () => {
        if (P.look[key] === it.id) return;
        P.look[key] = it.id; S.look = P.look; Save.write();
        const hp = P.hp; P.refreshStats(); P.hp = Math.min(hp, P.maxHp);
        this.detail = { key, id: it.id }; this.renderPause();
        const f = this.box.querySelector(`.invitem[data-id="${it.id}"]`); if (f) f.focus();
      }, 'invitem');
      c.dataset.id = it.id;
      c.setAttribute('aria-pressed', on);
      c.setAttribute('aria-label', it.name + (on ? ', ausgerüstet' : ', ausrüsten'));
      c.append(this.itemIcon(key, it.id), this.el('span', 'iname', it.name), this.el('span', 'badge w' + it.w, WEIGHT[it.w]));
      if (on) c.append(this.el('span', 'eqmark', 'E'));
      const show = () => { this.drawDetail(det, { key, id: it.id }); };
      c.addEventListener('mouseenter', show); c.addEventListener('focus', show);
      c.addEventListener('mouseleave', () => this.drawDetail(det, { key, id: P.look[key] }));
      inv.append(c);
    }
    for (let i = list.length; i < 8; i++) inv.append(this.el('div', 'invitem empty'));   // leere Fächer
    left.append(inv, det);

    const tr = this.el('div', 'trow');
    tr.append(this.el('h4', null, 'Traits'));
    const act = TRAITS.filter(t => G.traits.includes(t.id));
    if (act.length) for (const T of act) {
      const d = this.el('div', 'trait'); d.style.setProperty('--tc', T.col);
      d.append(this.el('b', null, T.name), this.el('span', 'cd', T.desc)); tr.append(d);
    } else tr.append(this.el('p', 'note', 'Keine Traits aktiv. Ein neues Trait-System folgt.'));
    left.append(tr);

    // ----- Mitte: große Figur -----
    const st = computeStats(P.look);
    const mid = this.el('div', 'herostage');
    const nm = this.el('div', 'heroname');
    nm.append(this.el('b', null, P.look.name || 'Held'));
    const race = this.el('span', 'herorace'); race.append(this.el('span', null, st.race.name), this.el('span', 'badge w' + st.race.w, WEIGHT[st.race.w]));
    nm.append(race);
    this.bigPv = this.preview(Object.assign({}, P.look), ['idle', 'idle', ...this.weaponPoses(P.look.weapon), 'idle', 'run'], 80, 1, 'transparent');
    this.bigPv.className = 'pv big';
    const bars = this.el('div', 'herobars');
    bars.append(this.bar('Leben', Math.ceil(P.hp), P.maxHp, '#e0503a'), this.bar('Ki', Math.floor(P.ki || 0), KI_MAX, '#7fd1ff'));
    mid.append(nm, this.el('div', 'ring'), this.bigPv, bars);

    // ----- rechts: Werte -----
    const right = this.el('div', 'statcol');
    right.append(this.el('h3', null, 'Werte'));
    const airJ = st.airJumps + (Skills.has('wolke', 2) ? 1 : 0);
    const rows = [
      ['Leben', String(P.maxHp)],
      ['Ki', String(KI_MAX)],
      ['Schaden', Math.round(st.dmg * 100) + ' %'],
      ['Schutz', Math.round(st.def * 100) + ' %'],
      ['Angriffstempo', st.overW ? '−' + Math.round(PENALTY.weapon * st.overW * 100) + ' %' : '100 %'],
      ['Lauftempo', st.overA ? '−' + Math.round(PENALTY.move * st.overA * 100) + ' %' : '100 %'],
      ['Luftsprünge', String(airJ)],
      ['Reichweite', st.reach ? '+' + st.reach + ' px' : 'kurz'],
      ['Rückstoß', st.kb < 0.8 ? 'kaum' : st.kb > 1.1 ? 'stark' : 'normal'],
      ['Gewicht Volk', WEIGHT[st.race.w]],
    ];
    const dl = this.el('dl', 'statlist');
    for (const [k, v] of rows) dl.append(this.el('dt', null, k), this.el('dd', null, v));
    right.append(dl);
    if (st.overW > 0) right.append(this.el('p', 'warnline', `${st.weapon.name} ist zu schwer: Angriffe langsamer.`));
    if (st.overA > 0) right.append(this.el('p', 'warnline', `${st.armor.name} ist zu schwer: du bist langsamer.`));

    body.append(left, mid, right);
    this.drawDetail(det, this.detail && this.detail.key === key ? this.detail : { key, id: P.look[key] });
  },
  // Inventar-Symbol: die Figur im Kleinen mit genau diesem Teil
  itemIcon(key, id) {
    const look = Object.assign({}, G.player.look, { [key]: id });
    const c = this.preview(look, key === 'weapon' ? this.weaponPoses(id).slice(0, 1) : ['idle'], 48, 1, 'transparent');
    c.className = 'pv icon';
    return c;
  },
  weaponPoses(id) {
    const M = MOVESETS[id]; if (!M) return ['jab'];
    return [...M.l1.poses, ...(M.heavy.poses === 'spin' ? ['spin'] : M.heavy.poses)];
  },
  bar(label, v, max, col) {
    const d = this.el('div', 'mbar');
    const t = this.el('div', 'mbarl'); t.append(this.el('span', null, label), this.el('span', null, `${v} / ${max}`));
    const track = this.el('div', 'track'), fill = this.el('i');
    fill.style.width = Math.max(0, Math.min(100, v / max * 100)) + '%'; fill.style.background = col;
    track.append(fill); d.append(t, track); return d;
  },
  drawDetail(det, D) {
    const P = G.player, isW = D.key === 'weapon';
    const it = byId(isW ? WEAPONS : ARMORS, D.id), cur = computeStats(P.look);
    if (!it) { det.innerHTML = ''; return; }
    const look = Object.assign({}, P.look, { [D.key]: D.id }), st = computeStats(look);
    det.innerHTML = '';
    const h = this.el('div', 'dhead');
    h.append(this.el('b', null, it.name), this.el('span', 'badge w' + it.w, WEIGHT[it.w]));
    h.append(P.look[D.key] === D.id ? this.el('span', 'eq', 'ausgerüstet') : this.el('span', 'eqhint', 'Klicken zum Ausrüsten'));
    det.append(h, this.el('p', 'cd', it.desc));
    const diff = (a, b) => { const x = Math.round((a - b) * 100); return x ? this.el('span', x > 0 ? 'up' : 'down', ` ${x > 0 ? '▲' : '▼'} ${Math.abs(x)} %`) : ''; };
    const dl = this.el('dl', 'statlist');
    const add = (k, v, d) => { const dd = this.el('dd', null, v); if (d) dd.append(d); dl.append(this.el('dt', null, k), dd); };
    if (isW) {
      add('Schaden', Math.round(st.dmg * 100) + ' %', diff(st.dmg, cur.dmg));
      add('Tempo', it.tempo);
      add('Reichweite', it.reach ? '+' + it.reach + ' px' : 'kurz');
      const M = MOVESETS[it.id];
      if (M) add('Angriffe', [M.l1.name, M.heavy.name, M.upper.name].join(', '));
    } else add('Schutz', Math.round(it.def * 100) + ' %', diff(st.def, cur.def));
    det.append(dl);
    const over = isW ? st.overW : st.overA;
    if (over > 0) det.append(this.el('p', 'warnline', isW
      ? `Zu schwer für ${st.race.name}: Angriffe ${Math.round(PENALTY.weapon * over * 100)} % langsamer.`
      : `Zu schwer für ${st.race.name}: ${Math.round(PENALTY.move * over * 100)} % langsamer.`));
    // große Figur zeigt das Teil
    const p = this.previews.find(x => x.c === this.bigPv);
    if (p) { p.look = look; p.poses = ['idle', ...(isW ? this.weaponPoses(D.id) : ['run', 'idle'])]; }
  },

  // ---------- Tab: Quests (folgt) ----------
  questTab(body) {
    const p = this.panel(null, 'empty');
    const em = this.el('div', 'emblem'); em.append(this.el('span', null, '!')); p.append(em);
    p.append(this.el('h3', null, 'Noch keine Quests'));
    p.append(this.el('p', 'note', 'Hier siehst du bald deine Aufträge: was zu tun ist, wo es hingeht und was es als Belohnung gibt.'));
    const cols = this.el('div', 'qcols');
    for (const t of ['Aktiv', 'Erledigt']) { const c = this.panel(t, 'qcol'); c.append(this.el('p', 'note', '–')); cols.append(c); }
    body.append(p, cols);
  },

  // ---------- Tab: Skill-Baum (neues System folgt) ----------
  skillTab(body) {
    const un = Skills.data.unlocked;
    const info = this.panel(null, 'banner');
    info.append(this.el('b', null, 'Das neue Skill-System kommt bald.'),
      this.el('span', 'note', un.length ? ` Bis dahin kannst du hier deine Skill-Trees wie gewohnt lernen (${Skills.data.equipped.length} / ${SKILL_SLOTS}). Techniken auf ${SKILL_KEYS.map((k, i) => actionKey('skill' + (i + 1))).join(' / ')}.` : ' Noch keine Skill-Trees gefunden. Du findest ihre Siegel auf deiner Reise.'));
    body.append(info);
    if (!un.length) return;
    const d = this.el('div', 'cards');
    for (const T of SKILL_TREES.filter(t => un.includes(t.id))) {
      const on = Skills.data.equipped.includes(T.id), lv = Skills.level(T.id);
      const c = this.btn('', () => { if (on) Skills.unequip(T.id); else Skills.equip(T.id); this.renderPause(); }, 'card');
      c.setAttribute('aria-pressed', on);
      c.style.setProperty('--tc', T.col);
      c.append(this.el('span', 'cn', T.name), this.el('span', 'cm', `Stufe ${lv} · ${T.ki} Ki`), this.el('span', 'cd', T.lv.slice(0, lv).join(' ')));
      if (!on && Skills.data.equipped.length >= SKILL_SLOTS) c.disabled = true;
      d.append(c);
    }
    body.append(d);
  },

  // ---------- Tab: System ----------
  systemTab(body) {
    const nav = this.panel(null, 'snav');
    for (const [id, label] of [['opts', 'Einstellungen'], ['keys', 'Steuerung'], ['help', 'Tutorials']]) {
      const t = this.btn(label, () => { this.sub = id; this.renderPause(); }, 'snavbtn');
      t.setAttribute('aria-pressed', this.sub === id);
      nav.append(t);
    }
    nav.append(this.el('hr'));
    if (this.fromTitle) nav.append(this.btn('Zurück', () => this.openTitle(), 'btn'));
    else {
      nav.append(this.btn('Weiterspielen', () => this.resume(), 'btn big'));
      if (Story.active && !Story.flags.victory) nav.append(this.btn('Zum letzten Checkpoint', () => { this.close(); this.onCheckpoint(); }, 'btn'));
      nav.append(this.btn('Zurück ins Hauptmenü', () => { this.close(); this.onTitle(); }, 'btn ghost'));
    }
    const content = this.panel({ opts: 'Einstellungen', keys: 'Steuerung', help: 'Tutorials' }[this.sub], 'scontent');
    if (this.sub === 'keys') this.keysTab(content);
    else if (this.sub === 'help') this.helpTab(content);
    else this.optsTab(content);
    body.append(nav, content);
  },
  helpTab(body) {
    const k = a => { const e = this.el('kbd', null, actionKey(a)); return e; };
    const combo = (...parts) => {
      const d = this.el('span', 'combo');
      parts.forEach((p, i) => {
        if (i) d.append(this.el('span', 'plus', p.startsWith && p.startsWith('~') ? ' ' : ' + '));
        d.append(p.startsWith && p.startsWith('~') ? this.el('span', 'ctx', p.slice(1)) : typeof p === 'string' ? k(p) : p);
      });
      return d;
    };
    const W = MOVESETS[G.player.look.weapon] || MOVESETS.faust, wn = byId(WEAPONS, G.player.look.weapon);
    const chain = []; for (let id = 'l1'; id && W[id]; id = W[id].next) chain.push(W[id].name);
    const air = []; for (let id = 'a1'; id && W[id]; id = W[id].next) air.push(W[id].name);
    const groups = [
      ['Bewegung', [
        [combo('left'), combo('right'), 'Laufen'],
        [combo('jump'), 'Springen, in der Luft nochmal für den Doppelsprung'],
        [combo('down', 'jump'), 'Durch eine dünne Plattform nach unten fallen'],
        [combo('dash'), 'Dash: kurz unverwundbar, auch in der Luft'],
      ]],
      ['Angriffe' + (wn ? ' mit ' + wn.name : ''), [
        [combo('light', 'light', 'light'), 'Kombo: ' + chain.join(' → ')],
        [combo('light', 'heavy'), 'Kombo mit schwerem Abschluss (' + W.heavy.name + ')'],
        [combo('heavy'), W.heavy.name],
        [combo('up', 'heavy'), W.upper.name + ': schleudert Gegner hoch (auch einmal in der Luft)'],
        [combo('~In der Luft', 'light'), 'Luftkombo: ' + air.join(' → ')],
        [combo('~In der Luft', 'heavy'), W.aheavy.name],
        [combo('~In der Luft', 'down', 'heavy'), 'Downslam: kracht in den Boden'],
      ]],
      ['Packen & Werfen', [
        [combo('grab'), 'Gegner packen, dann in Laufrichtung werfen'],
        [combo('grab', 'up'), 'Himmelswurf: wirft den Gegner nach oben'],
        [combo('grab', 'down'), 'Bodenwurf: schmettert ihn auf den Boden'],
      ]],
      ['Verteidigung', [
        [combo('parry'), 'Parieren kurz bevor ein Treffer kommt: Konter mit 50 % mehr Schaden. Daneben gedrückt gibt es eine kurze Pause.'],
        [combo('dash'), 'Durch Angriffe hindurch ausweichen'],
      ]],
      ['Techniken & Welt', [
        [combo('skill1'), 'Techniken 1 bis 3 (' + ['skill1', 'skill2', 'skill3'].map(actionKey).join(' / ') + '), kosten Ki'],
        [combo('interact'), 'Benutzen: an Schreinen rasten, Truhen öffnen, reden'],
        [combo('map'), 'Karte'],
      ]],
    ];
    for (const [title, rows] of groups) {
      body.append(this.el('h4', null, title));
      const t = this.el('div', 'help');
      for (const r of rows) {
        const row = this.el('div', 'hrow'), keys = this.el('div', 'hkeys');
        for (const x of r.slice(0, -1)) keys.append(x);
        row.append(keys, this.el('span', null, r[r.length - 1]));
        t.append(row);
      }
      body.append(t);
    }
    body.append(this.el('p', 'note', 'Die Tasten passen sich deiner Belegung unter „Steuerung“ an.'));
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
