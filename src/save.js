'use strict';
// ============================================================
//  Spielstand und Einstellungen (im Browser gespeichert)
//
//  Bei der Charakter-Erstellung wählt man nur Volk, Name und Farben.
//  Waffen, Rüstungen, Traits und Skill-Trees schaltet man im Spiel frei.
// ============================================================

const Save = {
  data: null,
  fresh(look) {
    return {
      v: 2, look,
      unlocked: { weapons: ['faust'], armors: ['gewand'], traits: [], talismans: [], relics: [] }, items: {},
      traits: [], mon: 0, titles: ['wanderer'], title: null,
      story: { cp: 0, weapon: false, done: false },
      world: { room: 'kirihara', shrine: 'kirihara', seen: ['kirihara'], chests: [], realms: ['mensch'] },
    };
  },
  load() {
    try { this.data = JSON.parse(localStorage.getItem('mythenriss.save') || 'null'); } catch (e) { this.data = null; }
    if (this.data && this.data.v !== 2) this.data = null;
    if (this.data) {                                       // ältere Spielstände ergänzen
      const U = this.data.unlocked;
      for (const k of ['weapons', 'armors', 'traits', 'talismans', 'relics']) if (!U[k]) U[k] = [];
      if (!this.data.items) this.data.items = {};
    }
    return this.data;
  },
  write() { try { if (this.data) localStorage.setItem('mythenriss.save', JSON.stringify(this.data)); } catch (e) { /* egal */ } },
  newGame(look) {
    this.data = this.fresh(look);
    Skills.resetAll();
    this.write();
  },
  has(kind, id) { return !!this.data && this.data.unlocked[kind].includes(id); },
  unlock(kind, id) { if (this.data && !this.has(kind, id)) { this.data.unlocked[kind].push(id); this.write(); } },
};

const Settings = {
  load() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem('mythenriss.settings') || 'null'); } catch (e) { s = null; }
    if (s) {
      Object.assign(G.settings, s.opts || {});
      setKeymap(s.keys || null);
    }
  },
  write() {
    const keys = {};
    for (const a in DEFAULT_KEYS) keys[a] = KEYMAP[a];
    try { localStorage.setItem('mythenriss.settings', JSON.stringify({ opts: G.settings, keys })); } catch (e) { /* egal */ }
  },
  // Taste neu belegen (2 Plätze pro Aktion): die Taste wird anderen Aktionen weggenommen.
  // code = null leert den Platz.
  bind(action, code, slot = 0) {
    const cur = [KEYMAP[action][0] || null, KEYMAP[action][1] || null];
    if (code) for (const a in DEFAULT_KEYS) KEYMAP[a] = KEYMAP[a].filter(k => k !== code);
    cur[slot] = code;
    KEYMAP[action] = cur.filter((k, i) => k && cur.indexOf(k) === i);
    const map = {};
    for (const a in DEFAULT_KEYS) map[a] = KEYMAP[a];
    setKeymap(map);
    this.write();
  },
  resetKeys() { setKeymap(null); this.write(); },
};
Settings.load();
