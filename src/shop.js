'use strict';
// ============================================================
//  Besitz, Beute, Laden, Schmied, Inventar
//  Händlerin Ume (kaufen) und Schmied Tetsu (herstellen) leben in Kirihara.
// ============================================================

const MERCHANT = 'Händlerin Ume', SMITH = 'Schmied Tetsu';
const MERCHANT_X = 640, SMITH_X = 2050;
const MERCHANT_LOOK = { skin: '#f2c9a0', hair: '#3a2418', outfit: '#8a3a5a', accent: '#e8b43a', weapon: 'faust' };
const SMITH_LOOK = { skin: '#a86f48', hair: '#1d1a2b', outfit: '#3a3442', accent: '#c8372d', weapon: 'kanabo', armor: 'lamellen', race: 'oniblut' };
const SRC_TEXT = { shop: 'Händlerin in Kirihara', craft: 'Schmied in Kirihara', find: 'Truhe', drop: 'Seltene Beute', quest: 'Quest', base: 'Geschichte / Truhe' };

const Items = {
  feed: [],
  get bag() { const S = Save.data; if (!S.items) S.items = {}; return S.items; },
  count(id) { return Save.data ? this.bag[id] || 0 : 0; },
  gain(id, n = 1, quiet) {
    if (!Save.data || n <= 0) return;
    this.bag[id] = this.count(id) + n;
    const I = MATERIALS[id] || CONSUMABLES[id];
    if (!quiet && I) this.note('+' + n + ' ' + I.name, I.col);
  },
  take(id, n) { if (this.count(id) < n) return false; this.bag[id] -= n; if (!this.bag[id]) delete this.bag[id]; return true; },
  owns(id) { const g = gearOf(id); return !!g && Save.has(g.kind, id); },
  // Ausrüstung bekommen (egal woher)
  give(id, quiet) {
    const g = gearOf(id); if (!g || this.owns(id)) return null;
    Save.unlock(g.kind, id);
    if (!quiet) this.note(g.it.name, '#ffd36b', true);
    return g.it;
  },
  note(text, col, big) { this.feed.push({ text, col, t: big ? 260 : 170 }); if (this.feed.length > 5) this.feed.shift(); },

  // ---------- Beute ----------
  drop(e) {
    if (!Explore.active || G.arena || e.dummy) return;
    const d = MAT_DROPS[e.kind];
    if (d && Math.random() < d[1]) this.gain(d[0], Math.random() < 0.25 ? 2 : 1);
    for (const W of [...WEAPONS, ...ARMORS]) {          // seltene Ausrüstung
      const s = W.src;
      if (s.src === 'drop' && s.from === e.kind && !this.owns(W.id) && Math.random() < s.chance) {
        this.give(W.id);
        G.msg = { text: 'SELTENE BEUTE!', sub: W.name.toUpperCase(), t: 220 };
        FX.burst(e.x, e.y - 20, ['#ffd36b', '#ffffff', '#ff7a2a'], 40, 3, 2, 40, -0.03);
      }
    }
  },
  fengxiLoot(b) {
    const r = (a, z) => a + Math.floor(Math.random() * (z - a + 1));
    this.gain('hauer', r(3, 5)); this.gain('maehne', r(5, 8)); this.gain('schwarte', r(5, 8));
    if (Math.random() < 0.6) this.gain('glutherz', Math.random() < 0.25 ? 2 : 1);
  },

  // ---------- Kaufen und Herstellen ----------
  shopList() {
    return [...WEAPONS, ...ARMORS, ...TALISMANS, ...RELICS].filter(x => x.src && x.src.src === 'shop');
  },
  craftList() { return [...WEAPONS, ...ARMORS, ...TALISMANS, ...RELICS].filter(x => x.src && x.src.src === 'craft'); },
  buy(id) {
    const g = gearOf(id); if (!g || this.owns(id)) return false;
    const p = g.it.src.price; if (Traits.mon < p) return false;
    Save.data.mon -= p; this.give(id, true); Save.write(); return true;
  },
  buyItem(id, n = 1) {
    const I = CONSUMABLES[id] || MATERIALS[id], p = I.price * n; if (!p || Traits.mon < p) return false;
    Save.data.mon -= p; this.gain(id, n, true); Save.write(); return true;
  },
  canCraft(it) {
    const s = it.src; if (this.owns(it.id) || Traits.mon < (s.mon || 0)) return false;
    return Object.entries(s.mats).every(([m, n]) => this.count(m) >= n);
  },
  craft(id) {
    const g = gearOf(id); if (!g || !this.canCraft(g.it)) return false;
    const s = g.it.src;
    for (const [m, n] of Object.entries(s.mats)) this.take(m, n);
    Save.data.mon -= s.mon || 0; this.give(id, true); Save.write(); return true;
  },
  // ---------- Verbessern ----------
  lvl(id) { return (Save.data && Save.data.up && Save.data.up[id]) || 0; },
  upCost(it) {
    const n = this.lvl(it.id); if (n >= UPGRADE.max) return null;
    const own = it.src && it.src.src === 'craft' ? Object.keys(it.src.mats)[0] : UPGRADE.mat[it.base || it.id] || 'eisenerz';
    const mats = { eisenerz: 2 * (n + 1) }; if (own !== 'eisenerz') mats[own] = 3 * (n + 1);
    return { mats, mon: UPGRADE.mon * (n + 1) };
  },
  canUp(it) {
    const c = this.upCost(it); if (!c || !this.owns(it.id) || Traits.mon < c.mon) return false;
    return Object.entries(c.mats).every(([m, n]) => this.count(m) >= n);
  },
  upgrade(id) {
    const g = gearOf(id); if (!g || !this.canUp(g.it)) return false;
    const c = this.upCost(g.it);
    for (const [m, n] of Object.entries(c.mats)) this.take(m, n);
    Save.data.mon -= c.mon; Save.data.up = Save.data.up || {}; Save.data.up[id] = this.lvl(id) + 1;
    if (G.player) G.player.refreshStats(); Save.write(); return true;
  },
  use(id) {
    const I = CONSUMABLES[id], P = G.player; if (!I || !this.take(id, 1)) return false;
    I.use(P); Save.write(); FX.burst(P.x, P.y - 20, [I.col, '#ffffff'], 14, 2, 1, 20, -0.03); return true;
  },
  srcText(it) {
    const s = it.src || { src: 'base' };
    if (s.src === 'find') return 'Truhe: ' + (ROOMS[s.room] ? ROOMS[s.room].name : '?');
    if (s.src === 'drop') return 'Seltene Beute von ' + ({ oni: 'Oni', fengxi: 'Fengxi' }[s.from] || s.from);
    if (s.src === 'quest') return s.text || 'Quest';
    if (s.src === 'shop') return 'Händlerin in Kirihara · ' + s.price + ' Mon';
    if (s.src === 'craft') return 'Schmied in Kirihara: ' + Object.entries(s.mats).map(([m, n]) => n + '× ' + MATERIALS[m].name).join(', ') + (s.mon ? ', ' + s.mon + ' Mon' : '');
    return SRC_TEXT.base;
  },

  // ---------- Relikte im Kampf ----------
  rageT: 0, rageCd: 0,
  relicHurt(P) {
    if (!Traits.get('relic.fengxi') || this.rageCd > 0 || P.hp <= 0 || P.hp >= P.maxHp * 0.35) return;
    this.rageCd = 3600; this.rageT = 480;
    P.hp = Math.min(P.maxHp, P.hp + Math.round(P.maxHp * 0.2));
    FX.num(P.x, P.y - 60, 'RASEREI', '#ff7a2a');
    FX.burst(P.x, P.y - 24, ['#ff7a2a', '#ffb347', '#ffffff'], 30, 2.8, 2, 30, -0.04);
  },
  tick() { if (this.rageT > 0) this.rageT--; if (this.rageCd > 0) this.rageCd--; },
  drawHUD(ctx) {
    let y = Titles.cur() ? 68 : 64;
    for (const f of this.feed) {
      ctx.globalAlpha = Math.min(1, f.t / 30);
      pixelText(ctx, f.text, 10, y, f.col); y += 10;
      f.t--;
    }
    ctx.globalAlpha = 1;
    this.feed = this.feed.filter(f => f.t > 0);
    const P = G.player;
    if (this.rageT > 0 && P && (G.frame >> 2) % 2) { ctx.fillStyle = 'rgba(255,90,40,0.08)'; ctx.fillRect(0, 0, VW, VH); }
  },
};

// ---------- Fundtruhen in die Gebiete stellen (fester Platz, weit weg von den Durchgängen) ----------
(function placeFindChests() {
  for (const it of FIND_CHESTS) {
    const R = ROOMS[it.src.room]; if (!R || R.legacy) continue;
    const g = R.grid || (R.grid = parseRoom(R)), C = R.cols;
    const at = (c, r) => (c < 0 || r < 0 || c >= C || r >= R.rows) ? 1 : g[r * C + c];
    const ok = (c, r) => at(c, r) === 1 && at(c, r - 1) === 0 && at(c, r - 2) === 0;
    const far = c => Math.min(...R.exits.map(e => e.s === 'L' ? c : e.s === 'R' ? C - c : Math.abs(c - (e.a + e.b) / 2)));
    const used = [...(R.chests || []), R.shrine, R.relic].filter(Boolean);
    let best = null, bd = -1;
    for (let r = 3; r < R.rows; r++) for (let c = 3; c < C - 3; c++) {
      if (!ok(c, r) || !ok(c - 1, r) || !ok(c + 1, r) || at(c - 2, r - 1) === 3 || at(c + 2, r - 1) === 3) continue;
      if (used.some(u => Math.abs(u[0] - c) < 6 && Math.abs(u[1] - r) < 4)) continue;
      const d = far(c) + r * 0.01;
      if (d > bd) { bd = d; best = [c, r]; }
    }
    if (best) R.chests = (R.chests || []).concat([[best[0], best[1], { it: it.id }]]);
  }
})();

// ---------- Fenster: Händlerin, Schmied ----------
function gearIcon(UIo, it, kind) {
  if (kind === 'weapons' || kind === 'armors') return UIo.itemIcon(kind === 'weapons' ? 'weapon' : 'armor', it.id);
  const d = UIo.el('div', 'gicon'); d.style.setProperty('--tc', it.col); d.append(UIo.el('span', null, it.k)); return d;
}
Object.assign(UI, {
  openShop(which) {
    G.mode = 'menu'; this.shopWhich = which;
    this.show('pause board shop', () => this.renderShop(), () => this.resume());
  },
  renderShop() {
    const b = this.box, smith = this.shopWhich === 'smith'; b.innerHTML = ''; this.previews = [];
    const head = this.el('div', 'mhead'); head.append(this.el('h2', 'btitle', smith ? SMITH : MERCHANT)); b.append(head);
    b.append(this.el('p', 'note bnote', `Du hast ${Traits.mon} Mon` + (smith ? ' · Materialien bekommst du von Gegnern und von Fengxi' : '')));
    const grid = this.el('div', 'shopgrid');
    const cell = (it, kind) => {
      const c = this.el('div', 'scard' + (Items.owns(it.id) ? ' owned' : ''));
      c.append(gearIcon(this, it, kind));
      const info = this.el('div', 'sinfo');
      const tag = { weapons: 'Waffe', armors: 'Rüstung', talismans: 'Talisman', relics: 'Relikt' }[kind];
      info.append(this.el('span', 'skind', tag + (it.w !== undefined ? ' · ' + WEIGHT[it.w] : '') + (it.base ? ' · ' + byId(WEAPONS, it.base).name : '')));
      info.append(this.el('b', null, it.name));
      const st = kind === 'weapons' ? `Schaden ${Math.round(it.dmg * 100)} %` : kind === 'armors' ? `Schutz ${Math.round(it.def * 100)} %` : '';
      info.append(this.el('span', 'sdesc', (st ? st + ' · ' : '') + it.desc.split('. ')[0].replace(/\.$/, '') + '.'));
      c.append(info);
      const s = it.src, row = this.el('div', 'sbuy');
      if (Items.owns(it.id)) row.append(this.el('span', 'sown', '✓ besessen'));
      else if (smith) {
        const ul = this.el('ul', 'smats');
        for (const [m, n] of Object.entries(s.mats)) {
          const M = MATERIALS[m], have = Items.count(m);
          const li = this.el('li', have >= n ? 'ok' : 'no', `${M.name} ${Math.min(have, n)}/${n}`); li.style.setProperty('--mc', M.col); ul.append(li);
        }
        if (s.mon) ul.append(this.el('li', Traits.mon >= s.mon ? 'ok' : 'no', s.mon + ' Mon'));
        row.append(ul);
        const bt = this.btn('Schmieden', () => { if (Items.craft(it.id)) { Items.note(it.name, '#ffd36b', true); this.renderShop(); } }, 'btn big');
        bt.disabled = !Items.canCraft(it); row.append(bt);
      } else {
        const bt = this.btn(`Kaufen · ${s.price} Mon`, () => { if (Items.buy(it.id)) this.renderShop(); }, 'btn big');
        bt.disabled = Traits.mon < s.price; row.append(bt);
      }
      c.append(row); return c;
    };
    const sec = (title, list) => { if (!list.length) return; b.append(this.el('h3', 'shead', title)); const g2 = this.el('div', 'shopgrid'); for (const [it, k] of list) g2.append(cell(it, k)); b.append(g2); };
    const tag = it => gearOf(it.id).kind;
    const list = (smith ? Items.craftList() : Items.shopList()).map(it => [it, tag(it)]);
    list.sort((a, b2) => Items.owns(a[0].id) - Items.owns(b2[0].id));
    if (!smith) {
      b.append(this.el('h3', 'shead', 'Vorräte'));
      const g3 = this.el('div', 'shopgrid');
      for (const [id, I] of [...Object.entries(CONSUMABLES), ['eisenerz', MATERIALS.eisenerz]]) {
        const c = this.el('div', 'scard');
        const ic = this.el('div', 'gicon'); ic.style.setProperty('--tc', I.col); ic.append(this.el('span', null, I.k)); c.append(ic);
        const info = this.el('div', 'sinfo');
        info.append(this.el('span', 'skind', CONSUMABLES[id] ? 'Verbrauch' : 'Material'), this.el('b', null, I.name), this.el('span', 'sdesc', (I.desc || 'Zum Schmieden.') + ' Im Beutel: ' + Items.count(id)));
        c.append(info);
        const row = this.el('div', 'sbuy');
        const bt = this.btn(`Kaufen · ${I.price} Mon`, () => { if (Items.buyItem(id)) this.renderShop(); }, 'btn big'); bt.disabled = Traits.mon < I.price; row.append(bt);
        c.append(row); g3.append(c);
      }
      b.append(g3);
    }
    sec(smith ? 'Rezepte' : 'Ausrüstung', list);
    if (smith) {                                         // Verbessern: alles, was man besitzt
      const S = Save.data, P = G.player, own = [...WEAPONS.filter(w => S.unlocked.weapons.includes(w.id)).map(w => [w, 'weapons']),
        ...ARMORS.filter(a => S.unlocked.armors.includes(a.id)).map(a => [a, 'armors'])];
      const eq = it => P && (P.look.weapon === it.id || P.look.armor === it.id);
      own.sort((a, b2) => eq(b2[0]) - eq(a[0]));
      b.append(this.el('h3', 'shead', 'Verbessern'));
      b.append(this.el('p', 'note bnote', 'Jede Stufe: Waffen +6 % Schaden, Rüstungen +3 % Schutz. Höchstens +3.'));
      const g4 = this.el('div', 'shopgrid');
      for (const [it, kind] of own) {
        const n = Items.lvl(it.id), isW = kind === 'weapons', c = this.el('div', 'scard');
        c.append(gearIcon(this, it, kind));
        const info = this.el('div', 'sinfo');
        info.append(this.el('span', 'skind', (isW ? 'Waffe' : 'Rüstung') + ' · Stufe ' + n + ' / ' + UPGRADE.max + (eq(it) ? ' · ausgerüstet' : '')));
        info.append(this.el('b', null, gearName(it)));
        const now = isW ? Math.round(it.dmg * (1 + UPGRADE.dmg * n) * 100) : Math.round((it.def + UPGRADE.def * n) * 100);
        const nxt = isW ? Math.round(it.dmg * (1 + UPGRADE.dmg * (n + 1)) * 100) : Math.round((it.def + UPGRADE.def * (n + 1)) * 100);
        info.append(this.el('span', 'sdesc', (isW ? 'Schaden ' : 'Schutz ') + now + ' %' + (n < UPGRADE.max ? ' → ' + nxt + ' %' : '')));
        c.append(info);
        const row = this.el('div', 'sbuy'), cost = Items.upCost(it);
        if (!cost) row.append(this.el('span', 'sown', '★ höchste Stufe'));
        else {
          const ul = this.el('ul', 'smats');
          for (const [m, k] of Object.entries(cost.mats)) { const M = MATERIALS[m], have = Items.count(m); const li = this.el('li', have >= k ? 'ok' : 'no', `${M.name} ${Math.min(have, k)}/${k}`); li.style.setProperty('--mc', M.col); ul.append(li); }
          ul.append(this.el('li', Traits.mon >= cost.mon ? 'ok' : 'no', cost.mon + ' Mon'));
          row.append(ul);
          const bt = this.btn('Verbessern auf +' + (n + 1), () => { if (Items.upgrade(it.id)) { Items.note(gearName(it), '#7fd6c8', true); this.renderShop(); } }, 'btn big');
          bt.disabled = !Items.canUp(it); row.append(bt);
        }
        c.append(row); g4.append(c);
      }
      b.append(g4);
    }
    const nav = this.el('div', 'row'); nav.append(this.btn('Zurück ins Spiel', () => this.resume(), 'btn')); b.append(nav);
    b.append(this.el('p', 'foot', 'Esc: zurück zum Spiel · Ausrüsten im Menü unter Charakter, Gegenstände unter Inventar'));
    const f = b.querySelector('button:not([disabled])'); if (f && !this._shopKeepFocus) f.focus();
  },

  // ---------- Tab: Inventar ----------
  invTab(body) {
    const cols = this.el('div', 'invcols');
    const mats = this.panel('Materialien', 'ivcol');
    const ownM = Object.keys(MATERIALS).filter(id => Items.count(id));
    if (!ownM.length) mats.append(this.el('p', 'note', 'Du hast noch keine Materialien.'));
    const mg = this.el('div', 'ivgrid');
    for (const id of ownM) {
      const M = MATERIALS[id], n = Items.count(id);
      const c = this.el('div', 'ivitem'); c.style.setProperty('--tc', M.col);
      const ic = this.el('div', 'gicon sm'); ic.append(this.el('span', null, M.k)); c.append(ic);
      const t = this.el('div', 'ivtext'); t.append(this.el('b', null, M.name), this.el('span', null, 'von ' + M.from));
      c.append(t, this.el('span', 'ivn', '×' + n));
      mg.append(c);
    }
    if (ownM.length) mats.append(mg);
    const right = this.el('div', 'ivcol');
    const use = this.panel('Verbrauchsgüter');
    const ownC = Object.entries(CONSUMABLES).filter(([id]) => Items.count(id));
    if (!ownC.length) use.append(this.el('p', 'note', 'Du hast keine Verbrauchsgüter.'));
    for (const [id, I] of ownC) {
      const n = Items.count(id), c = this.el('div', 'ivitem'); c.style.setProperty('--tc', I.col);
      const ic = this.el('div', 'gicon sm'); ic.append(this.el('span', null, I.k)); c.append(ic);
      const t = this.el('div', 'ivtext'); t.append(this.el('b', null, I.name), this.el('span', null, I.desc)); c.append(t);
      c.append(this.el('span', 'ivn', '×' + n));
      c.append(this.btn('Benutzen', () => { Items.use(id); this.renderPause(); }, 'btn'));
      use.append(c);
    }
    use.append(this.el('p', 'note', `Leben ${Math.ceil(G.player.hp)} / ${G.player.maxHp} · Ki ${Math.floor(G.player.ki)} / ${KI_MAX}.`));
    const keys = this.panel('Besonderes');
    const W = Save.data.world || {};
    const kl = (W.keys || []).map(k => KEYS[k]).filter(Boolean);
    keys.append(this.el('p', 'note', `${Traits.mon} Mon` + (kl.length ? ' · ' + kl.map(k => k.name).join(', ') : '')));
    const S = Save.data, cnt = (k, L) => String(L.filter(x => S.unlocked[k].includes(x.id)).length);
    const dl = this.el('dl', 'statlist');
    for (const [k, v] of [['Waffen', cnt('weapons', WEAPONS)], ['Rüstungen', cnt('armors', ARMORS)], ['Talismane', cnt('talismans', TALISMANS)], ['Relikte', cnt('relics', RELICS)], ['Traits', String(Traits.owned().length)]])
      dl.append(this.el('dt', null, k), this.el('dd', null, v));
    keys.append(dl);
    right.append(use, keys);
    cols.append(mats, right);
    body.append(cols);
  },
});

// kurze Beschreibung der Zusatzwerte eines Ausrüstungsteils
function gearBonusText(m) {
  const KN = { kappa: 'Kappas', gaki: 'Gaki', oni: 'Oni', raiju: 'Raijū', fengxi: 'Fengxi' };
  const T = { dmg: v => `+${v} % Schaden`, hp: v => `+${v} Leben`, def: v => `+${v} % Schutz`, ki: v => `+${v} % Ki`, crit: v => `${v} % kritische Treffer`,
    boss: v => `+${v} % gegen Bosse`, poise: v => `Haltung bricht ${v} % schneller`, leech: v => `${v} % Chance auf Heilung pro Treffer`,
    dodge: v => `${v} % Ausweichen`, run: v => `+${v} % Lauftempo`, jump: v => `+${v} % Sprungkraft`, kbIn: v => `${v} % weniger Rückstoß` };
  return Object.entries(m).map(([k, v]) => k.startsWith('vs.') ? `+${v} % gegen ${KN[k.slice(3)] || k.slice(3)}` : T[k] ? T[k](v) : '').filter(Boolean).join(' · ');
}

// Marktstand und Amboss im Dorf
function drawStall(ctx, x, gy) {
  vbox(ctx, x - 16, gy - 12, 32, 12, '#6b4a2e', 2);                    // Tisch
  vbox(ctx, x - 18, gy - 34, 3, 22, '#5a3424', 1); vbox(ctx, x + 15, gy - 34, 3, 22, '#5a3424', 1);
  for (let i = 0; i < 5; i++) vbox(ctx, x - 20 + i * 8, gy - 38, 8, 5, i % 2 ? '#f3e9dc' : '#c8372d', 1);   // Markise
  vbox(ctx, x - 12, gy - 16, 5, 4, '#f3e9dc', 1); vbox(ctx, x - 4, gy - 17, 4, 5, '#7dff9a', 1); vbox(ctx, x + 3, gy - 16, 6, 4, '#7fd1ff', 1);
}
function drawAnvil(ctx, x, gy, t) {
  vbox(ctx, x - 6, gy - 6, 12, 6, '#2a2630', 1);
  vbox(ctx, x - 9, gy - 12, 18, 6, '#46404f', 2);
  vbox(ctx, x + 9, gy - 11, 4, 3, '#46404f', 1);
  vbox(ctx, x - 22, gy - 14, 10, 14, '#3a2a2a', 2);                     // Esse
  ctx.fillStyle = (t >> 3) % 2 ? '#ff7a2a' : '#ffb347'; ctx.fillRect(x - 20, gy - 12, 6, 4);
  if (t % 20 === 0) FX.burst(x - 17, gy - 16, ['#ff7a2a', '#ffd36b'], 1, 0.5, 1, 18, -0.04);
}
