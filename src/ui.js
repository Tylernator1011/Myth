'use strict';
// ============================================================
//  Menüs über dem Spielfeld: Titel, Charakter-Erstellung, Fass (Startwaffe),
//  Pause-Menü (Ausrüstung, Steuerung, Einstellungen)
// ============================================================

const UI = {
  box: null, previews: [], capture: null, tab: 'char', sub: null, detail: null, slotSel: 'weapon', bigPv: null, skSel: null, onClose: null,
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
      // Esc (oder die eigene Pause-Taste) schließt das Menü; das Spiel darf den Tastendruck nicht auch noch sehen,
      // sonst öffnet es das Menü sofort wieder
      if ((e.code === 'Escape' || (this.box.classList.contains('pause') && (KEYMAP.pause || []).includes(e.code))) && this.onClose && !e.repeat) {
        e.preventDefault(); e.stopPropagation(); this.onClose(); return;
      }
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
    this.box.hidden = true; this.box.className = 'ui'; this.box.innerHTML = ''; this.previews = []; this.onClose = null; this.capture = null;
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
        const skinName = { tengu: 'Gefieder', vanara: 'Fell', affe: 'Fell', rakshasa: 'Fell' }[look.race] || 'Haut';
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
  PAUSE_TABS: [['char', 'Charakter'], ['inv', 'Inventar'], ['quests', 'Quests'], ['skills', 'Skill-Baum'], ['system', 'System']],
  tabList() { return typeof Admin !== 'undefined' && Admin.on ? this.PAUSE_TABS.concat([['admin', 'Admin']]) : this.PAUSE_TABS; },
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
    const ids = this.tabList().map(t => t[0]), i = ids.indexOf(this.tab);
    this.tab = ids[(i + step + ids.length) % ids.length]; this.detail = null; this.renderPause();
    const t = this.box.querySelector('.tab[aria-selected=true]'); if (t) t.focus();
  },
  renderPause() {
    const b = this.box; b.innerHTML = ''; this.previews = [];
    const head = this.el('div', 'mhead');
    const tabs = this.el('div', 'tabs'); tabs.setAttribute('role', 'tablist');
    const list = this.fromTitle ? [['system', 'System']] : this.tabList();
    if (this.tab === 'admin' && !list.some(t => t[0] === 'admin')) this.tab = 'system';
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
    else if (this.tab === 'inv') this.invTab(body);
    else if (this.tab === 'skills') this.skillTab(body);
    else if (this.tab === 'admin') this.adminTab(body);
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
    const SLOTS = [['weapon', 'Waffe', 'weapons', WEAPONS], ['armor', 'Rüstung', 'armors', ARMORS], ['talisman', 'Talisman', 'talismans', TALISMANS], ['relic', 'Relikt', 'relics', RELICS]];
    if (!SLOTS.some(x => x[0] === this.slotSel)) this.slotSel = 'weapon';
    const key = this.slotSel, SL = SLOTS.find(x => x[0] === key), isGear = key === 'weapon' || key === 'armor';

    // ----- links: Slots, Inventar, Details -----
    const left = this.el('div', 'eqcol');
    left.append(this.el('h3', null, 'Ausrüstung'));
    const slots = this.el('div', 'eqslots');
    for (const [k, label, , L] of SLOTS) {
      const it = L.find(x => x.id === P.look[k]);
      const s = this.btn('', () => { this.slotSel = k; this.detail = null; this.renderPause(); }, 'eqslot');
      s.setAttribute('aria-pressed', key === k);
      s.setAttribute('aria-label', `${label}: ${it ? it.name : 'leer'}. Inventar öffnen`);
      if (it) s.append(this.itemIcon(k, it.id)); else s.append(this.el('span', 'lock', '–'));
      s.append(this.el('small', null, label));
      slots.append(s);
    }
    left.append(slots);

    left.append(this.el('h4', null, 'Inventar · ' + { weapon: 'Waffen', armor: 'Rüstungen', talisman: 'Talismane (nur passiv)', relic: 'Relikte (eines pro Boss)' }[key]));
    const inv = this.el('div', 'inv');
    const list = SL[3].filter(x => S.unlocked[SL[2]].includes(x.id));
    const det = this.el('div', 'detail');
    for (const it of list) {
      const on = P.look[key] === it.id;
      const c = this.btn('', () => {
        if (on && isGear) return;
        P.look[key] = on ? null : it.id; S.look = P.look; Save.write();   // Talisman/Relikt: nochmal klicken legt ab
        const hp = P.hp; P.refreshStats(); P.hp = Math.min(hp, P.maxHp);
        this.detail = { key, id: it.id }; this.renderPause();
        const f = this.box.querySelector(`.invitem[data-id="${it.id}"]`); if (f) f.focus();
      }, 'invitem');
      c.dataset.id = it.id;
      c.setAttribute('aria-pressed', on);
      c.setAttribute('aria-label', it.name + (on ? ', ausgerüstet' : ', ausrüsten'));
      c.append(this.itemIcon(key, it.id), this.el('span', 'iname', isGear ? gearName(it) : it.name));
      if (isGear) c.append(this.el('span', 'badge w' + it.w, WEIGHT[it.w]));
      if (on) c.append(this.el('span', 'eqmark', 'E'));
      const show = () => { this.drawDetail(det, { key, id: it.id }); };
      c.addEventListener('mouseenter', show); c.addEventListener('focus', show);
      c.addEventListener('mouseleave', () => this.drawDetail(det, { key, id: P.look[key] }));
      inv.append(c);
    }
    for (let i = list.length; i < 8; i++) inv.append(this.el('div', 'invitem empty'));   // leere Fächer
    if (!list.length && !isGear) det.append(this.el('p', 'note', key === 'talisman'
      ? 'Noch keine Talismane. Es gibt sie bei der Händlerin, beim Schmied und in Truhen.'
      : 'Noch keine Relikte. Jeder Boss hat eines: Gōzans gibt der Älteste für eine Aufgabe, Fengxis schmiedet Tetsu aus seinen Resten.'));
    left.append(inv, det);

    const tr = this.el('div', 'trow');

    // ----- Mitte: große Figur -----
    const st = computeStats(P.look);
    const mid = this.el('div', 'herostage');
    const nm = this.el('div', 'heroname');
    nm.append(this.el('b', null, P.look.name || 'Held'));
    const race = this.el('span', 'herorace'); race.append(this.el('span', null, st.race.name), this.el('span', 'badge w' + st.race.w, WEIGHT[st.race.w]));
    nm.append(race);
    if (Save.data && !G.arena) {                         // Titel: nur Zierde
      const T = Titles.cur(), tb = this.btn(T ? T.name : 'Titel wählen', () => this.openTitles(), 'herotitle' + (T ? '' : ' none'));
      if (T) tb.style.setProperty('--tc', T.col); nm.append(tb);
    }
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

    this.traitPanel(tr);
    right.append(tr);
    body.append(left, mid, right);
    this.drawDetail(det, this.detail && this.detail.key === key ? this.detail : { key, id: P.look[key] });
  },
  // Inventar-Symbol: die Figur im Kleinen mit genau diesem Teil
  itemIcon(key, id) {
    if (key === 'talisman' || key === 'relic') {
      const it = (key === 'talisman' ? TALISMANS : RELICS).find(x => x.id === id);
      const d = this.el('div', 'gicon'); d.style.setProperty('--tc', it ? it.col : '#888'); d.append(this.el('span', null, it ? it.k : '?')); return d;
    }
    const look = Object.assign({}, G.player.look, { [key]: id });
    const c = this.preview(look, key === 'weapon' ? this.weaponPoses(id).slice(0, 1) : ['idle'], 48, 1, 'transparent');
    c.className = 'pv icon';
    return c;
  },
  weaponPoses(id) {
    const M = MOVESETS[wBase(id)]; if (!M) return ['jab'];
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
    if (D.key === 'talisman' || D.key === 'relic') {
      const it = (D.key === 'talisman' ? TALISMANS : RELICS).find(x => x.id === D.id);
      if (!it) return; det.innerHTML = '';
      const h = this.el('div', 'dhead'); h.append(this.el('b', null, it.name));
      h.append(P.look[D.key] === D.id ? this.el('span', 'eq', 'ausgerüstet · klicken zum Ablegen') : this.el('span', 'eqhint', 'Klicken zum Ausrüsten'));
      det.append(h, this.el('p', 'cd', it.desc));
      if (it.boss) det.append(this.el('p', 'cd', 'Relikt von ' + it.boss + '.'));
      det.append(this.el('p', 'srcline', 'Herkunft: ' + Items.srcText(it)));
      return;
    }
    const it = byId(isW ? WEAPONS : ARMORS, D.id), cur = computeStats(P.look);
    if (!it) { det.innerHTML = ''; return; }
    const look = Object.assign({}, P.look, { [D.key]: D.id }), st = computeStats(look);
    det.innerHTML = '';
    const h = this.el('div', 'dhead');
    h.append(this.el('b', null, gearName(it)), this.el('span', 'badge w' + it.w, WEIGHT[it.w]));
    h.append(P.look[D.key] === D.id ? this.el('span', 'eq', 'ausgerüstet') : this.el('span', 'eqhint', 'Klicken zum Ausrüsten'));
    det.append(h, this.el('p', 'cd', it.desc));
    if (it.m) det.append(this.el('p', 'cd bonus', 'Bonus: ' + gearBonusText(it.m)));
    det.append(this.el('p', 'srcline', 'Herkunft: ' + Items.srcText(it)));
    const diff = (a, b) => { const x = Math.round((a - b) * 100); return x ? this.el('span', x > 0 ? 'up' : 'down', ` ${x > 0 ? '▲' : '▼'} ${Math.abs(x)} %`) : ''; };
    const dl = this.el('dl', 'statlist');
    const add = (k, v, d) => { const dd = this.el('dd', null, v); if (d) dd.append(d); dl.append(this.el('dt', null, k), dd); };
    if (isW) {
      add('Schaden', Math.round(st.dmg * 100) + ' %', diff(st.dmg, cur.dmg));
      add('Tempo', it.tempo);
      add('Reichweite', it.reach ? '+' + it.reach + ' px' : 'kurz');
      const M = MOVESETS[it.base || it.id];
      if (M) add('Angriffe', [M.l1.name, M.heavy.name, M.upper.name].join(', '));
    } else add('Schutz', Math.round(st.def * 100) + ' %', diff(st.def, cur.def));
    if (Items.lvl(it.id)) add('Stufe', '+' + Items.lvl(it.id) + ' (Schmied)');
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

  // ---------- Tab: Skill-Baum ----------
  //  Oben: Level, Skillpunkte, entdeckte Trees (höchstens 3 gelernt).
  //  Mitte: die gelernten Trees als Spalten mit Knoten, rechts Details zum gewählten Knoten.
  //  Unten: die Tasten 1-5.
  skillTab(body) {
    const D = Skills.data, P = Skills.points();
    // ----- Kopf -----
    const head = this.el('div', 'skhead');
    const lv = this.el('div', 'sklevel');
    const need = xpNeed(D.level), max = D.level >= LEVEL_MAX;
    lv.append(this.el('b', null, 'Level ' + D.level));
    const xb = this.el('div', 'track'), xf = this.el('i'); xf.style.width = (max ? 100 : D.xp / need * 100) + '%'; xf.style.background = '#f2c14e'; xb.append(xf);
    lv.append(xb, this.el('small', null, max ? 'Höchstes Level erreicht' : `${D.xp} / ${need} Erfahrung bis Level ${D.level + 1}`));
    const pts = this.el('div', 'skpoints' + (P > 0 ? ' has' : ''));
    pts.append(this.el('b', null, String(P)), this.el('small', null, P === 1 ? 'Skillpunkt' : 'Skillpunkte'));
    const chips = this.el('div', 'skchips');
    chips.append(this.el('small', 'sklabel', `Trees ${D.trees.length} / ${TREE_SLOTS} gelernt`));
    chips.append(this.el('p', 'note', 'Neue Trees erspielst du nur mit freiem Platz. Verlernen gibt die Punkte zurück, der Tree ist dann aber weg.'));
    head.append(lv, pts, chips);

    // ----- Bäume -----
    const main = this.el('div', 'skmain');
    const cols = this.el('div', 'skcols');
    if (!this.skSel || !NODE_BY_KEY[this.skSel] || !Skills.learnedTree(NODE_BY_KEY[this.skSel].tree)) this.skSel = D.trees.length ? SKILL_BY_ID[D.trees[0]].nodes[0].key : null;
    for (let i = 0; i < TREE_SLOTS; i++) {
      const id = D.trees[i], col = this.el('section', 'sktree');
      if (!id) {
        col.classList.add('free');
        col.append(this.el('b', null, 'Freier Platz'), this.el('p', 'note', 'Erspiele neue Trees auf deiner Reise: durch Ereignisse, Geheimnisse und bald auch Quests.'));
        cols.append(col); continue;
      }
      const T = SKILL_BY_ID[id];
      col.style.setProperty('--tc', T.col);
      const th = this.el('div', 'skth');
      th.append(this.el('b', null, T.name));
      const spent = Skills.treeSpent(id);
      const fb = this.btn('Verlernen', () => {
        if (!confirm(`${T.name} verlernen?\n\nAlle Knoten werden zurückgesetzt, du bekommst ${spent} Skillpunkt${spent === 1 ? '' : 'e'} zurück. Der Tree ist danach komplett weg: Willst du ihn wieder, musst du ihn ganz neu freischalten (${Skills.unlockReq(T, true).text}).`)) return;
        Skills.forgetTree(id); this.skSel = null; this.renderPause();
      }, 'skforget');
      th.append(fb);
      col.append(th);
      const rows = Math.max(...T.nodes.map(n => n.y)) + 1;
      const graph = this.el('div', 'skgraph'); graph.style.setProperty('--rows', rows);
      const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', `0 0 300 ${rows * 100}`); svg.setAttribute('preserveAspectRatio', 'none');
      const cx = n => (n.x + 0.5) * 100, cy = n => n.y * 100;
      for (const n of T.nodes) for (const [pid, pr] of n.req) {
        const p = T.nodes.find(q => q.id === pid); if (!p) continue;
        const l = document.createElementNS(NS, 'path');
        const x1 = cx(p), y1 = cy(p), x2 = cx(n), y2 = cy(n);
        l.setAttribute('d', x1 === x2 ? `M${x1} ${y1}L${x2} ${y2}` : `M${x1} ${y1}C${x1} ${(y1 + y2) / 2} ${x2} ${(y1 + y2) / 2} ${x2} ${y2}`);
        l.setAttribute('class', Skills.rank(id, pid) >= pr ? 'lit' : '');
        l.setAttribute('vector-effect', 'non-scaling-stroke');
        svg.append(l);
      }
      graph.append(svg);
      for (const n of T.nodes) {
        const r = Skills.rank(id, n.id);
        const st = r >= n.max ? 'max' : r > 0 ? 'learned' : Skills.reqMet(n) ? (Skills.canLearn(n.key) ? 'open' : 'ready') : 'locked';
        const b = this.btn('', () => { this.skSel = n.key; this.renderPause(); const f = this.box.querySelector(`.sknode[data-k="${n.key}"]`); if (f) f.focus(); }, 'sknode ' + st + (n.type === 'skill' ? ' skill' : ''));
        b.dataset.k = n.key;
        b.style.left = (n.x + 0.5) / 3 * 100 + '%'; b.style.top = `calc(${n.y} * var(--row) + 8px)`;
        b.setAttribute('aria-pressed', this.skSel === n.key);
        b.setAttribute('aria-label', `${n.name}, Rang ${r} von ${n.max}`);
        const ring = this.el('span', 'ring'); ring.append(this.el('span', 'glyph', n.name.replace(/[^A-Za-zÄÖÜäöü0-9]/g, '').slice(0, 2)));
        const pips = this.el('span', 'pips'); for (let k = 0; k < n.max; k++) pips.append(this.el('i', k < r ? 'on' : ''));
        b.append(ring, this.el('span', 'nname', n.name), pips);
        graph.append(b);
      }
      col.append(graph);
      cols.append(col);
    }
    main.append(cols);

    // ----- Details -----
    const det = this.el('aside', 'skdetail');
    const N = this.skSel && NODE_BY_KEY[this.skSel];
    if (!N) det.append(this.el('p', 'note', 'Lerne einen Tree, dann erscheinen hier seine Knoten.'));
    else {
      const T = SKILL_BY_ID[N.tree], r = Skills.rank(N.tree, N.id);
      det.style.setProperty('--tc', T.col);
      det.append(this.el('small', 'sktree-name', T.name));
      det.append(this.el('h3', null, N.name));
      const tags = this.el('div', 'sktags');
      tags.append(this.el('span', 'tag', N.type === 'skill' ? (N.form ? 'Verwandlung' : 'Technik') : 'Passiv'));
      if (N.type === 'skill') {
        const ki = Math.ceil(N.ki * (T.classic && r >= 2 ? 0.7 : 1));
        tags.append(this.el('span', 'tag ki', ki + ' Ki'));
      }
      tags.append(this.el('span', 'tag', `Rang ${r} / ${N.max}`));
      det.append(tags);
      const ul = this.el('ol', 'skranks');
      N.text.forEach((t, i) => { const li = this.el('li', i < r ? 'got' : i === r ? 'next' : '', t); li.prepend(this.el('b', null, `Rang ${i + 1}: `)); ul.append(li); });
      det.append(ul);
      if (N.req.length) {
        const rq = this.el('ul', 'skreq');
        for (const [pid, pr] of N.req) {
          const p = T.nodes.find(q => q.id === pid), ok = Skills.rank(N.tree, pid) >= pr;
          rq.append(this.el('li', ok ? 'ok' : 'no', `${ok ? '✓' : '✗'} ${p.name}${pr > 1 ? ' Rang ' + pr : ''}`));
        }
        det.append(this.el('small', 'sklabel', 'Voraussetzung'), rq);
      }
      if (r < N.max) {
        const cost = N.cost[r], can = Skills.canLearn(N.key);
        const lb = this.btn(`${r ? 'Verbessern' : 'Lernen'} · ${cost} Punkt${cost === 1 ? '' : 'e'}`, () => { Skills.learn(N.key); this.renderPause(); }, 'btn big');
        if (!can) { lb.disabled = true; det.append(lb, this.el('p', 'note', !Skills.reqMet(N) ? 'Erst die Voraussetzung lernen.' : 'Nicht genug Skillpunkte. Jedes Level gibt einen.')); }
        else det.append(lb);
      } else det.append(this.el('p', 'skmaxed', 'Voll ausgebaut'));
      if (N.type === 'skill' && r > 0) {
        det.append(this.el('small', 'sklabel', 'Auf Taste legen'));
        const keys = this.el('div', 'skkeys');
        for (let i = 0; i < SKILL_SLOTS; i++) {
          const here = D.slots[i] === N.key;
          const kb = this.btn(actionKey('skill' + (i + 1)), () => { Skills.setSlot(i, here ? null : N.key); this.renderPause(); }, 'skkey' + (here ? ' on' : ''));
          kb.title = here ? 'Von dieser Taste nehmen' : D.slots[i] ? 'Ersetzt ' + NODE_BY_KEY[D.slots[i]].name : 'Frei';
          keys.append(kb);
        }
        det.append(keys);
      }
    }
    main.append(det);

    // ----- Tasten 1-5 -----
    const bar = this.el('div', 'skbar');
    for (let i = 0; i < SKILL_SLOTS; i++) {
      const s = Skills.slot(i), b = this.el(s ? 'button' : 'div', 'skslot' + (s ? ' on' : ''));
      b.append(this.el('kbd', null, actionKey('skill' + (i + 1))));
      if (s) {
        b.type = 'button'; b.style.setProperty('--tc', s.col);
        b.append(this.el('span', null, s.name), this.el('small', null, s.ki + ' Ki'));
        b.title = 'Anklicken: Technik von der Taste nehmen';
        b.addEventListener('click', () => { Skills.setSlot(i, null); this.renderPause(); });
      } else b.append(this.el('span', 'empty', 'frei'));
      bar.append(b);
    }
    body.append(head, main, bar);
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
    const W = MOVESETS[wBase(G.player.look.weapon)] || MOVESETS.faust, wn = byId(WEAPONS, G.player.look.weapon);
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
        [combo('skill1'), 'Techniken auf den Tasten ' + ['skill1', 'skill2', 'skill3', 'skill4', 'skill5'].map(actionKey).join(' / ') + ', kosten Ki. Belegen im Skill-Baum.'],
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
    body.append(this.el('p', 'note', 'Controller: A springen, X schlagen, Y schwer, B packen, RT dashen, LT parieren, LB, RB und beide Sticks drücken Techniken 1-4, Steuerkreuz hoch benutzen, Start Pause.'));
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
