'use strict';
// ============================================================
//  Admin-Menü (nur für den eigenen Spielstand)
//  Erscheint als Tab „Admin“ im Menü, wenn in diesem Browser bzw. dieser App
//  mythenriss.admin = 1 gespeichert ist. An- und ausschalten: im offenen Menü
//  das Wort  mythadmin  tippen.
// ============================================================
const Admin = {
  god: false, power: false, infKi: false, buf: '',
  get on() { try { return localStorage.getItem('mythenriss.admin') === '1'; } catch (e) { return false; } },
  toggle() {
    const on = !this.on;
    try { if (on) localStorage.setItem('mythenriss.admin', '1'); else localStorage.removeItem('mythenriss.admin'); } catch (e) { /* egal */ }
    if (!on) { this.god = this.power = this.infKi = false; if (UI.tab === 'admin') UI.tab = 'system'; }
    G.msg = { text: on ? 'ADMIN AN' : 'ADMIN AUS', t: 90 };
    if (UI.open && UI.box.classList.contains('pause')) UI.renderPause();
  },
  // Geheimwort im offenen Menü
  init() {
    addEventListener('keydown', e => {
      if (!UI.open || e.key.length !== 1) return;
      this.buf = (this.buf + e.key.toLowerCase()).slice(-9);
      if (this.buf === 'mythadmin') { this.buf = ''; this.toggle(); }
    }, true);
  },
  tick() { if (this.infKi && G.player) G.player.ki = KI_MAX; },
  done(msg) { Save.write(); Skills.changed(true); if (msg) FX.num(G.player.x, G.player.y - 56, msg, '#7dff9a'); UI.renderPause(); },
  teleport(id) {
    const T = ROOMS[id];
    if (!Explore.active || !T) return;
    const ex = (T.exits || [])[0];
    UI.resume();
    if (ex) Explore.go(id, ex.to, ex.s); else { Explore.load(id); Explore.snapCam(); }
    G.player.hp = G.player.maxHp;
  },
};
Admin.init();

Object.assign(UI, {
  adminTab(body) {
    const P = G.player, D = Skills.data, S = Save.data, A = Admin;
    const row = (...els) => { const d = this.el('div', 'admrow'); d.append(...els); return d; };
    const tog = (label, key) => {
      const b = this.btn(label + (A[key] ? ': AN' : ': AUS'), () => { A[key] = !A[key]; this.renderPause(); }, 'btn admtog');
      b.setAttribute('aria-pressed', A[key]); return b;
    };

    // ----- Spieler -----
    const pl = this.panel('Spieler');
    pl.append(row(
      this.btn('Heilen', () => { P.hp = P.maxHp; A.done('VOLL'); }),
      this.btn('Ki voll', () => { P.ki = KI_MAX; A.done('KI'); })));
    pl.append(row(tog('Unverwundbar', 'god'), tog('10x Schaden', 'power'), tog('Unendlich Ki', 'infKi')));

    // ----- Level und Punkte -----
    const lv = this.panel('Level & Skillpunkte');
    lv.append(this.el('p', 'note', `Level ${D.level} · ${Skills.points()} freie Punkte`));
    const setLv = n => { D.level = clamp(n, 1, LEVEL_MAX); D.xp = 0; A.done('LEVEL ' + D.level); };
    lv.append(row(
      this.btn('Level −1', () => setLv(D.level - 1)), this.btn('Level +1', () => setLv(D.level + 1)),
      this.btn('Level +10', () => setLv(D.level + 10)), this.btn('Level ' + LEVEL_MAX, () => setLv(LEVEL_MAX))));
    lv.append(row(
      this.btn('+5 Punkte', () => { D.bonus += 5; A.done('+5'); }), this.btn('+20 Punkte', () => { D.bonus += 20; A.done('+20'); }),
      this.btn('+1000 Erfahrung', () => { Skills.gainXP(1000); A.done(); })));

    // ----- Skill-Trees -----
    const tr = this.panel('Skill-Trees');
    tr.append(this.el('p', 'note', `${D.trees.length} / ${TREE_SLOTS} gelernt. Hier geht Lernen ohne Freischalten, die 3er-Grenze bleibt.`));
    const list = this.el('div', 'admtrees');
    for (const T of SKILL_TREES) {
      const on = Skills.learnedTree(T.id), it = this.el('div', 'admtree');
      it.style.setProperty('--tc', T.col);
      it.append(this.el('b', null, T.name));
      if (on) {
        it.append(this.btn('Alles maximal', () => {
          for (const n of T.nodes) while (Skills.rank(T.id, n.id) < n.max) { D.bonus += n.cost[Skills.rank(T.id, n.id)]; if (!Skills.learn(n.key)) break; }
          A.done('MAX');
        }, 'btn ghost'));
        it.append(this.btn('Verlernen', () => { Skills.forgetTree(T.id); A.done(); }, 'btn ghost'));
      } else {
        const b = this.btn('Lernen', () => {
          if (!D.unlocked.includes(T.id)) D.unlocked.push(T.id);
          delete D.redo[T.id]; Skills.learnTree(T.id); A.done('NEU');
        }, 'btn ghost');
        if (D.trees.length >= TREE_SLOTS) b.disabled = true;
        it.append(b);
      }
      list.append(it);
    }
    tr.append(list);

    // ----- Ausrüstung, Schlüssel, Karte -----
    const eq = this.panel('Ausrüstung & Welt');
    eq.append(row(
      this.btn('Alle Ausrüstung', () => { S.unlocked.weapons = WEAPONS.map(w => w.id); S.unlocked.armors = ARMORS.map(a => a.id); S.unlocked.talismans = TALISMANS.map(a => a.id); S.unlocked.relics = RELICS.map(a => a.id); A.done('ALLES'); }),
      this.btn('+10 Materialien', () => { for (const id in MATERIALS) Items.gain(id, 10, true); A.done('MATERIAL'); }),
      this.btn('+1000 Mon', () => { Traits.addMon(1000); A.done('+1000 MON'); }),
      this.btn('Alle Traits', () => { for (const T of TRAITS) Save.unlock('traits', T.id); A.done('TRAITS'); }),
      this.btn('Alle Titel', () => { Save.data.titles = TITLES.map(T => T.id); Save.write(); A.done('TITEL'); }),
      this.btn('Alle Schlüssel', () => { const W = Explore.world(); for (const k of Object.keys(KEYS)) if (!W.keys.includes(k)) W.keys.push(k); A.done('SCHLÜSSEL'); }),
      this.btn('Karte aufdecken', () => {
        const W = Explore.world();
        for (const id of Object.keys(ROOMS)) { if (!W.seen.includes(id)) W.seen.push(id); if (!W.realms.includes(ROOMS[id].realm)) W.realms.push(ROOMS[id].realm); }
        A.done('KARTE');
      }),
      this.btn((Explore.realmOpen('himmel') ? 'Himmel & Unterwelt schließen' : 'Himmel & Unterwelt öffnen'), () => {
        const W = Explore.world(); W.open = Explore.realmOpen('himmel') ? [] : ['himmel', 'unterwelt']; A.done(W.open.length ? 'REICHE OFFEN' : 'REICHE ZU');
      })));

    // ----- Teleport -----
    const tp = this.panel('Teleport');
    if (!Explore.active) tp.append(this.el('p', 'note', 'Teleport geht erst in der offenen Welt (nach dem Dorf).'));
    else {
      for (const rk of Object.keys(REALMS)) {
        tp.append(this.el('small', 'sklabel', REALMS[rk].name));
        const g = this.el('div', 'admrow');
        for (const [id, R] of Object.entries(ROOMS)) if (R.realm === rk)
          g.append(this.btn(R.name + (R.boss ? ' (Boss)' : ''), () => Admin.teleport(id), 'btn ghost admtp' + (id === Explore.roomId ? ' here' : '')));
        tp.append(g);
      }
    }
    const col1 = this.el('div', 'admcol'), col2 = this.el('div', 'admcol');
    col1.append(pl, lv, eq); col2.append(tr, tp);
    body.append(col1, col2);
    body.append(this.el('p', 'note admhint', 'Admin-Modus ausschalten: im Menü „mythadmin“ tippen.'));
  },
});
